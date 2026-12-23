
/* ============================================================
   صندوق اتحاد - بارگذاری داده از اکسل
   نسخه: 5.1
   مرجع اطلاعات اعضا: فقط data1.xlsx
   انتخاب آخرین اطلاعات هر عضو بر اساس بزرگ‌ترین ID
   نام کاربری از ستون کاربری و رمز از ستون رمز
   حفظ تراکنش‌ها و فیلدهای پیامکی
   ============================================================ */

// ============================================================
// توابع کمکی کش کاربران
// ============================================================

function saveUsersToCache(usersList) {
    try {
        localStorage.setItem('sandogh_users_cache', JSON.stringify({
            version: 3,
            timestamp: Date.now(),
            users: usersList
        }));
    } catch (e) {}
}

function loadUsersFromCache() {
    try {
        const c = localStorage.getItem('sandogh_users_cache');
        if (!c) return null;

        const d = JSON.parse(c);

        if (d.version !== 3) return null;

        if (Date.now() - (d.timestamp || 0) > 24 * 60 * 60 * 1000) {
            return null;
        }

        return d.users;
    } catch (e) {
        return null;
    }
}

function clearUsersCache() {
    try {
        localStorage.removeItem('sandogh_users_cache');
    } catch (e) {}
}

// ============================================================
// تبدیل ID به عدد معتبر
// ============================================================

function parseExcelId(value) {
    if (value === null || value === undefined || value === '') return 0;

    let str = String(value).trim();

    const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
    const arabicDigits = '٠١٢٣٤٥٦٧٨٩';

    str = str.replace(/[۰-۹]/g, d => persianDigits.indexOf(d));
    str = str.replace(/[٠-٩]/g, d => arabicDigits.indexOf(d));
    str = str.replace(/[,،٬\s]/g, '');

    const number = Number(str);

    return Number.isFinite(number) ? number : 0;
}

// ============================================================
// خواندن فایل از گیت‌هاب
// data.json.gz و data1.xlsx
// ============================================================

async function parseOneExcelFile(url) {
    const totalStart = performance.now();

    const isMainData = url === DATA_URL;
    const fileLabel = isMainData ? 'data.json.gz' : 'data1.xlsx';

    console.log('⏱️ شروع دریافت:', fileLabel);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
        const sourceUrl = isMainData
            ? 'https://raw.githubusercontent.com/tasnim3174-source/sandogh-site/main/data.json.gz'
            : url;

        const fetchStart = performance.now();

        const finalUrl = sourceUrl +
            (sourceUrl.includes('?') ? '&' : '?') +
            '_t=' + Date.now();

        const response = await fetch(finalUrl, {
            cache: 'no-cache',
            signal: controller.signal
        });

        console.log(
            '⏱️ ' + fileLabel + ' - دریافت پاسخ:',
            ((performance.now() - fetchStart) / 1000).toFixed(2),
            'ثانیه'
        );

        if (!response.ok) {
            throw new Error('خطای سرور: ' + response.status);
        }

        const downloadStart = performance.now();
        const arrayBuffer = await response.arrayBuffer();

        console.log(
            '⏱️ ' + fileLabel + ' - دانلود کامل:',
            ((performance.now() - downloadStart) / 1000).toFixed(2),
            'ثانیه',
            '| حجم:',
            Math.round(arrayBuffer.byteLength / 1024),
            'KB'
        );

        clearTimeout(timeout);

        // ----------------------------------------------------
        // خواندن JSON GZIP یا XLSX
        // ----------------------------------------------------

        const jsonStart = performance.now();
        let rows = [];

        if (isMainData) {
            if (typeof DecompressionStream === 'undefined') {
                throw new Error('مرورگر از بازکردن فایل GZIP پشتیبانی نمی‌کند');
            }

            const decompressedStream = new Blob([arrayBuffer])
                .stream()
                .pipeThrough(new DecompressionStream('gzip'));

            const jsonText = await new Response(decompressedStream).text();
            const jsonData = JSON.parse(jsonText);

            if (!jsonData || !Array.isArray(jsonData.Sheet1)) {
                throw new Error('ساختار فایل JSON معتبر نیست یا Sheet1 وجود ندارد');
            }

            rows = jsonData.Sheet1;

            console.log(
                '⏱️ ' + fileLabel + ' - بازکردن JSON GZIP:',
                ((performance.now() - jsonStart) / 1000).toFixed(2),
                'ثانیه'
            );

        } else {
            const xlsxStart = performance.now();

            const wb = XLSX.read(arrayBuffer, { type: 'array' });
            const sh = wb.Sheets[wb.SheetNames[0]];

            if (!sh) {
                throw new Error('برگه اطلاعات در فایل اکسل پیدا نشد');
            }

            console.log(
                '⏱️ ' + fileLabel + ' - پردازش XLSX:',
                ((performance.now() - xlsxStart) / 1000).toFixed(2),
                'ثانیه'
            );

            const convertStart = performance.now();

            rows = XLSX.utils.sheet_to_json(sh, {
                defval: '',
                raw: false
            });

            console.log(
                '⏱️ ' + fileLabel + ' - تبدیل ردیف‌ها:',
                ((performance.now() - convertStart) / 1000).toFixed(2),
                'ثانیه'
            );
        }

        console.log('📊 ' + fileLabel + ' - تعداد ردیف:', rows.length);

        if (!rows.length) {
            return {
                members: [],
                transactions: [],
                users: []
            };
        }

        // ----------------------------------------------------
        // تشخیص ستون‌ها
        // ----------------------------------------------------

        const headers = Object.keys(rows[0]);

        // اطلاعات پشتیبانی و پیام سیستم از فایل اصلی
        if (isMainData) {
            const firstRow = rows[0];

            const supportPhone = findCol(
                ['telepon', 'تلفن', 'شماره تماس'],
                headers
            );

            if (supportPhone) {
                SUPPORT_INFO.phone = String(firstRow[supportPhone] || '').trim();
            }

            const supportAccount = findCol(
                ['shomareh hasab', 'شماره حساب صندوق', 'شماره حساب'],
                headers
            );

            if (supportAccount) {
                SUPPORT_INFO.accountNumber = String(firstRow[supportAccount] || '').trim();
            }

            const supportCard = findCol(
                ['shomareh kart', 'شماره کارت صندوق', 'شماره کارت', 'card'],
                headers
            );

            if (supportCard) {
                SUPPORT_INFO.cardNumber = String(firstRow[supportCard] || '').trim();
            }

            const supportSheba = findCol(
                ['adress', 'شماره شبا صندوق', 'شماره شبا', 'sheba', 'شبا'],
                headers
            );

            if (supportSheba) {
                SUPPORT_INFO.shebaNumber = String(firstRow[supportSheba] || '').trim();
            }

            const supportWebsite = findCol(
                ['web site', 'وب سایت', 'website', 'سایت'],
                headers
            );

            if (supportWebsite) {
                SUPPORT_INFO.websiteAddress = String(firstRow[supportWebsite] || '').trim();
            }

            const systemMessage = findCol(
                ['پیام سیستم', 'system message', 'message', 'پیام'],
                headers
            );

            if (systemMessage) {
                SYSTEM_MESSAGE = String(firstRow[systemMessage] || '').trim();
            }
        }

        const colMap = {
            accountNumber: findCol(['شماره حساب'], headers),
            name: findCol(['name', 'نام'], headers),
            phone: findCol(['phone', 'تلفن', 'تلفن 1'], headers),
            phone2: findCol(['phone2', 'تلفن2', 'تلفن 2'], headers),
            balance: findCol(['موجودی'], headers),
            savingsStatus: findCol(['وضعیت پس انداز'], headers),
            loanBalanceCol: findCol(['مانده وام'], headers),
            paidInstallments: findCol(['paidinstallments', 'تعداد قسط پرداخت شده'], headers),
            overdueInstallments: findCol(['overdueinstallments', 'تعداد قسط معوقه'], headers),
            remainingInstallments: findCol(['remaininginstallments', 'تعداد قسط مانده'], headers),
            monthlySalary: findCol(['monthlysalary', 'مقرری ماهانه'], headers),
            monthlySalaryApproved: findCol(['مقرری ماهانه مصوب'], headers),
            openDate: findCol(['date ozviyat', 'تاریخ عضویت'], headers),
            datMiladi: findCol(['dat miladi', 'تاریخ میلادی'], headers),
            dateBirth: findCol(['date birth'], headers),
            transactionDate: findCol(['transactiondate', 'تاریخ تراکنش'], headers),
            amount: findCol(['amount', 'مبلغ تراکنش'], headers),
            fishNumber: findCol(['fishnumber', 'شماره فیش'], headers),
            transactionName: findCol(['transactionname', 'نام تراکنش کننده'], headers),
            description: findCol(['description', 'توضیحات'], headers),
            installmentAmountTx: findCol(['مبلغ قسط واریزی'], headers),
            installmentDateTx: findCol(['تاریخ قسط واریزی'], headers),
            total: findCol(['total', 'جمع واریزی'], headers),
            active: findCol(['active'], headers),
            kodOmomi: findCol(['kod omomi'], headers),
            kodOverdue: findCol(['kod'], headers),
            noVam: findCol(['no vam', 'شماره وام'], headers),
            shenaseh: findCol(['shenaseh'], headers),
            namemahsool: findCol(['namemahsool'], headers),
            tozihmahsool: findCol(['tozihmahsool'], headers),
            price: findCol(['price'], headers),
            mojodiSekeh: findCol(['mojodi sekeh'], headers),
            karbari: findCol(['karbari', 'کاربری', 'username'], headers),
            ramz: findCol(['ramz', 'رمز', 'password'], headers),
            heh1: findCol(['heh1', 'کد خانوار'], headers),
            heh2: findCol(['heh2', 'نقش خانوار'], headers),
            mabVam1: findCol(['mab vam1', 'مبلغ وام مصوبه'], headers),
            tedad: findCol(['tedad', 'تعداد اقساط مصوبه'], headers),
            lock: findCol(['lock', 'قفل'], headers),
            mojodiTaInLahzeh: findCol(['mojodi ta in lahzeh'], headers),
            mablaghVamReceived: findCol(['mablagh vam', 'مبلغ وام دریافتی'], headers),
            dateSabt: findCol(['date sabt', 'تاریخ ثبت'], headers),
            dateVam: findCol(['date vam', 'تاریخ وام'], headers),
            akharinGhest: findCol(['akharin ghest', 'آخرین قسط'], headers),
            mablaghHarGhest: findCol(['mablagh har ghest', 'مبلغ هر قسط'], headers),
            mablaghKarmozd: findCol(['mablagh karmozd', 'مبلغ کارمزد'], headers),
            tedadAghsat: findCol(['tedad aghsat', 'تعداد اقساط'], headers),
            loanBalanceO: findCol(['ooooooo', 'مانده وام', 'loan balance'], headers),
            id: findCol(['ID', 'id'], headers),
            kodSarparast: findCol(['kod sarparast'], headers),
            kodMoavaghe: findCol(['kod moavaghe'], headers),
            kodMosabegheh: findCol(['kod mosabegheh'], headers),
            kodKhabarnameh: findCol(['kod khabarnameh'], headers),
            kodTavalod: findCol(['kod tavalod'], headers),
            kodMonasebat: findCol(['kod monasebat'], headers),
            waitingLoan: findCol([
                'CountOfdate ersal payamak vam',
                'تعداد افراد در نوبت وام',
                'waiting loan',
                'نوبت وام'
            ], headers),
            smsActive: findCol(['پیامک واریز', 'smsActive'], headers)
        };

        if (!colMap.accountNumber) {
            throw new Error('ستون شماره حساب در فایل پیدا نشد');
        }

        // فایل data1 برای تعیین آخرین اطلاعات عضو حتماً باید ID داشته باشد.
        if (!isMainData && !colMap.id) {
            throw new Error('ستون ID در فایل data1.xlsx پیدا نشد');
        }

        // ----------------------------------------------------
        // تعداد افراد در نوبت وام از فایل اصلی
        // ----------------------------------------------------

        if (isMainData) {
            let waitingLoanCount = 0;

            if (colMap.waitingLoan) {
                waitingLoanCount = parseInt(rows[0][colMap.waitingLoan]) || 0;
            }

            window.WAITING_LOAN_COUNT = waitingLoanCount;
        }

        // ----------------------------------------------------
        // ساخت تراکنش‌ها و آخرین رکورد هر حساب
        // ----------------------------------------------------

        const buildTransactionsStart = performance.now();

        const latestTxByAcc = new Map();
        const txs = [];

        rows.forEach((row, index) => {
            const accNum = String(row[colMap.accountNumber] || '').trim();

            if (!accNum) return;

            const rowId = colMap.id
                ? String(row[colMap.id] || '').trim()
                : String(index + 1);

            const txIdNum = colMap.id
                ? parseExcelId(row[colMap.id])
                : index + 1;

            const tx = {
                'ID': rowId,
                'شماره حساب': accNum,

                'مقرری ماهانه': colMap.monthlySalary
                    ? parseNum(row[colMap.monthlySalary]) : 0,

                'شماره فیش': colMap.fishNumber
                    ? String(row[colMap.fishNumber] || '') : '',

                'تاریخ تراکنش': colMap.transactionDate
                    ? String(row[colMap.transactionDate] || '') : '',

                'مبلغ تراکنش': colMap.amount
                    ? parseNum(row[colMap.amount]) : 0,

                'نام تراکنش کننده': colMap.transactionName
                    ? String(row[colMap.transactionName] || '') : '',

                'مبلغ قسط واریزی': colMap.installmentAmountTx
                    ? parseNum(row[colMap.installmentAmountTx]) : 0,

                'تاریخ قسط واریزی': colMap.installmentDateTx
                    ? String(row[colMap.installmentDateTx] || '') : '',

                'جمع واریزی': colMap.total
                    ? parseNum(row[colMap.total]) : 0,

                'موجودی': colMap.balance
                    ? parseNum(row[colMap.balance]) : 0,

                'تعداد قسط پرداخت شده': colMap.paidInstallments
                    ? parseNum(row[colMap.paidInstallments]) : 0,

                'تعداد قسط مانده': colMap.remainingInstallments
                    ? parseNum(row[colMap.remainingInstallments]) : 0,

                'وضعیت پس انداز': colMap.savingsStatus
                    ? parseNum(row[colMap.savingsStatus]) : 0,

                'مانده وام': colMap.loanBalanceO
                    ? parseNum(row[colMap.loanBalanceO])
                    : (colMap.loanBalanceCol
                        ? parseNum(row[colMap.loanBalanceCol])
                        : 0),

                _transactionId: rowId,

                _amount: colMap.amount
                    ? parseNum(row[colMap.amount]) : 0,

                smsActive: colMap.smsActive
                    ? parseBool(row[colMap.smsActive]) : false,

                smsOmomi: colMap.kodOmomi
                    ? parseBool(row[colMap.kodOmomi]) : false,

                smsKod: colMap.kodOverdue
                    ? parseBool(row[colMap.kodOverdue]) : false,

                smsSarparast: colMap.kodSarparast
                    ? parseBool(row[colMap.kodSarparast]) : false,

                smsMoavaghe: colMap.kodMoavaghe
                    ? parseBool(row[colMap.kodMoavaghe]) : false,

                smsMosabegheh: colMap.kodMosabegheh
                    ? parseBool(row[colMap.kodMosabegheh]) : false,

                smsKhabarnameh: colMap.kodKhabarnameh
                    ? parseBool(row[colMap.kodKhabarnameh]) : false,

                smsTavalod: colMap.kodTavalod
                    ? parseBool(row[colMap.kodTavalod]) : false,

                smsMonasebat: colMap.kodMonasebat
                    ? parseBool(row[colMap.kodMonasebat]) : false
            };

            txs.push(tx);

            const existingLatest = latestTxByAcc.get(accNum);

            if (!existingLatest || txIdNum > existingLatest.idNum) {
                latestTxByAcc.set(accNum, {
                    idNum: txIdNum,
                    tx: tx,
                    row: row
                });
            }
        });

        console.log(
            '⏱️ ' + fileLabel + ' - ساخت تراکنش‌ها:',
            ((performance.now() - buildTransactionsStart) / 1000).toFixed(2),
            'ثانیه',
            '| تعداد تراکنش:',
            txs.length
        );

        // ----------------------------------------------------
        // ساخت اطلاعات اعضا
        // در data1 فقط بزرگ‌ترین ID هر حساب انتخاب می‌شود.
        // اعضای data.json.gz در مرحله نهایی استفاده نمی‌شوند.
        // ----------------------------------------------------

        const buildMembersStart = performance.now();
        const membersMap = new Map();

        latestTxByAcc.forEach((data, accNum) => {
            const row = data.row;
            const memberId = membersMap.size + 1;

            const isCouncil = colMap.kodOverdue
                ? parseBool(row[colMap.kodOverdue])
                : false;

            const karbari = colMap.karbari
                ? String(row[colMap.karbari] || '').trim()
                : '';

            const ramz = colMap.ramz
                ? String(row[colMap.ramz] || '').trim()
                : '';

            const heh1 = colMap.heh1
                ? String(row[colMap.heh1] || '').trim()
                : '';

            const heh2 = colMap.heh2
                ? String(row[colMap.heh2] || '').trim()
                : '';

            membersMap.set(accNum, {
                id: memberId,
                _sourceId: data.idNum,

                firstName: colMap.name
                    ? String(row[colMap.name] || '').trim()
                    : '',

                accountNumber: accNum,

                phone1: colMap.phone
                    ? String(row[colMap.phone] || '').trim()
                    : '',

                phone2: colMap.phone2
                    ? String(row[colMap.phone2] || '').trim()
                    : '',

                openDate: colMap.openDate
                    ? String(row[colMap.openDate] || '').trim()
                    : '',

                datMiladi: colMap.datMiladi
                    ? String(row[colMap.datMiladi] || '').trim()
                    : '',

                birthDateShamsi: colMap.dateBirth
                    ? String(row[colMap.dateBirth] || '').trim()
                    : '',

                active: colMap.active
                    ? parseBool(row[colMap.active])
                    : true,

                balance: data.tx['موجودی'],

                currentMonthBalance: colMap.mojodiTaInLahzeh
                    ? parseNum(row[colMap.mojodiTaInLahzeh])
                    : 0,

                savingsStatus: data.tx['وضعیت پس انداز'],

                loanReceivedAmount: colMap.mablaghVamReceived
                    ? parseNum(row[colMap.mablaghVamReceived])
                    : 0,

                loanBalance: data.tx['مانده وام'],
                paidInstallments: data.tx['تعداد قسط پرداخت شده'],

                overdueInstallments: colMap.overdueInstallments
                    ? parseNum(row[colMap.overdueInstallments])
                    : 0,

                remainingInstallments: data.tx['تعداد قسط مانده'],
                monthlySalary: data.tx['مقرری ماهانه'],

                monthlySalaryApproved: colMap.monthlySalaryApproved
                    ? parseNum(row[colMap.monthlySalaryApproved])
                    : 0,

                loanRequestDate: colMap.dateSabt
                    ? String(row[colMap.dateSabt] || '').trim()
                    : '',

                loanReceiveDate: colMap.dateVam
                    ? String(row[colMap.dateVam] || '').trim()
                    : '',

                lastInstallmentDate: colMap.akharinGhest
                    ? String(row[colMap.akharinGhest] || '').trim()
                    : '',

                installmentAmount: colMap.mablaghHarGhest
                    ? parseNum(row[colMap.mablaghHarGhest])
                    : 0,

                feeAmount: colMap.mablaghKarmozd
                    ? parseNum(row[colMap.mablaghKarmozd])
                    : 0,

                totalInstallments: colMap.tedadAghsat
                    ? parseNum(row[colMap.tedadAghsat])
                    : 0,

                loanNumber: colMap.noVam
                    ? String(row[colMap.noVam] || '').trim()
                    : accNum,

                isCouncil: isCouncil,
                karbari: karbari,
                ramz: ramz,
                heh1: heh1,
                heh2: heh2,

                mabVam1: colMap.mabVam1
                    ? parseNum(row[colMap.mabVam1])
                    : 0,

                tedad: colMap.tedad
                    ? parseNum(row[colMap.tedad])
                    : 0,

                isLocked: colMap.lock
                    ? parseBool(row[colMap.lock])
                    : false,

                smsActive: data.tx.smsActive,
                smsOmomi: data.tx.smsOmomi,
                smsKod: data.tx.smsKod,
                smsSarparast: data.tx.smsSarparast,
                smsMoavaghe: data.tx.smsMoavaghe,
                smsMosabegheh: data.tx.smsMosabegheh,
                smsKhabarnameh: data.tx.smsKhabarnameh,
                smsTavalod: data.tx.smsTavalod,
                smsMonasebat: data.tx.smsMonasebat
            });
        });

        console.log(
            '⏱️ ' + fileLabel + ' - ساخت اعضا:',
            ((performance.now() - buildMembersStart) / 1000).toFixed(2),
            'ثانیه',
            '| تعداد اعضا:',
            membersMap.size
        );

        // ----------------------------------------------------
        // اتصال شناسه اعضا به تراکنش‌ها
        // ----------------------------------------------------

        const linkStart = performance.now();
        const membersArr = Array.from(membersMap.values());
        const accToIdMap = new Map();

        membersArr.forEach(member => {
            accToIdMap.set(member.accountNumber, member.id);
        });

        txs.forEach(tx => {
            tx._memberId = accToIdMap.get(tx['شماره حساب']) || 0;
        });

        console.log(
            '⏱️ ' + fileLabel + ' - اتصال شناسه‌ها:',
            ((performance.now() - linkStart) / 1000).toFixed(2),
            'ثانیه'
        );

        // ----------------------------------------------------
        // ساخت کاربران
        // نام کاربری و رمز فقط از ستون‌های خودشان
        // ----------------------------------------------------

        const usersStart = performance.now();
        const usersArr = [];
        const seenUsernames = new Set();

        membersArr.forEach(member => {
            const username = String(member.karbari || '').trim();
            const password = String(member.ramz || '').trim();

            if (!username || !password) return;

            if (seenUsernames.has(username)) {
                console.warn('⚠️ نام کاربری تکراری:', username);
                return;
            }

            seenUsernames.add(username);

            usersArr.push({
                id: member.id,
                username: username,
                password: password,
                role: member.isCouncil ? 'council' : 'member',
                memberId: member.id
            });
        });

        if (isMainData) {
            usersArr.push({
                id: 999,
                username: 'admin',
                password: 'admin123',
                role: 'admin',
                memberId: null
            });
        }

        console.log(
            '⏱️ ' + fileLabel + ' - ساخت کاربران:',
            ((performance.now() - usersStart) / 1000).toFixed(2),
            'ثانیه'
        );

        console.log('📊 نتیجه ' + fileLabel + ':', {
            members: membersArr.length,
            transactions: txs.length,
            users: usersArr.length
        });

        console.log(
            '⏱️ ' + fileLabel + ' - کل زمان:',
            ((performance.now() - totalStart) / 1000).toFixed(2),
            'ثانیه'
        );

        return {
            members: membersArr,
            transactions: txs,
            users: usersArr
        };

    } catch (error) {
        clearTimeout(timeout);

        console.error('❌ خطا در خواندن ' + fileLabel + ':', error);

        if (error.name === 'AbortError') {
            throw new Error('زمان بارگذاری به پایان رسید: ' + url);
        }

        throw error;
    }
}

// ============================================================
// بارگذاری فایل data1
// این فایل تنها مرجع اطلاعات اعضا است.
// ============================================================

async function loadFile1Smart() {
    try {
        const result = await parseOneExcelFile(DATA_URL_1);

        if (result && result.members && result.members.length > 0) {
            return {
                source: 'GitHub',
                data: result
            };
        }

        throw new Error('فایل data1.xlsx هیچ عضوی برنگرداند');

    } catch (err) {
        console.error('❌ بارگذاری فایل مرجع data1 ناموفق بود:', err.message);

        return {
            source: 'None',
            data: {
                members: [],
                transactions: [],
                users: []
            },
            error: err
        };
    }
}

// ============================================================
// بارگذاری و آماده‌سازی اطلاعات اصلی
// اطلاعات اعضا فقط از data1.xlsx
// تراکنش‌ها از هر دو فایل
// ============================================================

async function loadMainData() {

    if (typeof XLSX === 'undefined') {
        await new Promise(resolve => {
            const check = setInterval(() => {
                if (typeof XLSX !== 'undefined') {
                    clearInterval(check);
                    resolve();
                }
            }, 200);

            setTimeout(() => {
                clearInterval(check);
                resolve();
            }, 5000);
        });

        if (typeof XLSX === 'undefined') {
            throw new Error('کتابخانه XLSX بارگذاری نشد');
        }
    }

    // data1 مرجع الزامی اطلاعات اعضاست.
    // data.json.gz فقط برای تراکنش‌ها و اطلاعات عمومی خوانده می‌شود.
    const [dataOld, data1Result] = await Promise.all([
        parseOneExcelFile(DATA_URL).catch(err => {
            console.warn('⚠️ فایل data بارگذاری نشد:', err.message);

            return {
                members: [],
                transactions: [],
                users: []
            };
        }),

        loadFile1Smart()
    ]);

    // ----------------------------------------------------
    // 1. بررسی فایل مرجع اعضا
    // ----------------------------------------------------

    if (
        !data1Result ||
        !data1Result.data ||
        !Array.isArray(data1Result.data.members) ||
        data1Result.data.members.length === 0
    ) {
        throw new Error(
            'اطلاعات اعضا از data1.xlsx دریافت نشد؛ برای جلوگیری از نمایش اطلاعات قدیمی، بارگذاری متوقف شد.'
        );
    }

    const data1 = data1Result.data;

      // ----------------------------------------------------
    // 2. اعضا فقط از data1.xlsx
    // انتخاب آخرین اطلاعات هر حساب بر اساس بزرگ‌ترین ID
    // ----------------------------------------------------

    const combinedMembers = data1.members.map((member, index) => {
        const cleanMember = {...member};

        // شناسه داخلی یکتا
        cleanMember.id = index + 1;

        delete cleanMember._sourceId;

        return cleanMember;
    });

    // نگاشت شماره حساب به شناسه داخلی عضو
    const accToIdMap = new Map();

    combinedMembers.forEach(member => {
        const accountNumber = String(
            member.accountNumber || ''
        ).trim();

        if (accountNumber) {
            accToIdMap.set(accountNumber, member.id);
        }
    });

    // ----------------------------------------------------
    // 2-1. هماهنگ‌سازی کاربر انتخاب‌شده با شناسه داخلی
    // ----------------------------------------------------

    if (typeof currentUser !== 'undefined' && currentUser) {

        const selectedAccount = String(
            currentUser.accountNumber || ''
        ).trim();

        const selectedUsername = String(
            currentUser.username || ''
        ).trim();

        let selectedMember = null;

        // جست‌وجو با شماره حساب
        if (selectedAccount) {
            selectedMember = combinedMembers.find(member =>
                String(member.accountNumber || '').trim() === selectedAccount
            );
        }

        // در صورت پیدا نشدن، جست‌وجو با نام کاربری واقعی
        if (!selectedMember && selectedUsername) {
            selectedMember = combinedMembers.find(member =>
                String(member.karbari || '').trim() === selectedUsername
            );
        }

        if (selectedMember) {

            // شناسه داخلی عضو
            currentUser.id = selectedMember.id;
            currentUser.memberId = selectedMember.id;

            // حفظ شماره حساب واقعی
            currentUser.accountNumber = selectedMember.accountNumber;

            // حفظ نام کاربری و رمز از ستون‌های اصلی
            currentUser.username = selectedMember.karbari || currentUser.username;
            currentUser.password = selectedMember.ramz || currentUser.password;

            // هماهنگ‌سازی اطلاعات خانواده و دسترسی
            currentUser.firstName = selectedMember.firstName || currentUser.firstName;
            currentUser.phone = selectedMember.phone1 || currentUser.phone;
            currentUser.heh1 = selectedMember.heh1 || '';
            currentUser.heh2 = selectedMember.heh2 || '';
            currentUser.isCouncil = selectedMember.isCouncil === true;

            // ذخیره شناسه داخلی جدید
            try {
                localStorage.setItem(
                    'selectedMemberId',
                    String(selectedMember.id)
                );
            } catch (e) {}

            console.log('✅ شناسه کاربر فعال هماهنگ شد:', {
                accountNumber: currentUser.accountNumber,
                memberId: currentUser.memberId,
                username: currentUser.username
            });

        } else {
            console.error('❌ عضو انتخاب‌شده در data1.xlsx پیدا نشد:', {
                accountNumber: selectedAccount,
                username: selectedUsername
            });
        }
    }

    // ----------------------------------------------------
    // 3. ادغام تراکنش‌های دو فایل
    // اطلاعات اعضا از این بخش تغییر نمی‌کند.
    // ----------------------------------------------------

    const allTransactions = [
        ...(Array.isArray(dataOld.transactions) ? dataOld.transactions : []),
        ...(Array.isArray(data1.transactions) ? data1.transactions : [])
    ];

    const txMap = new Map();

    allTransactions.forEach(tx => {
        const transactionId = String(
            tx._transactionId || tx.ID || ''
        ).trim();

        const accountNumber = String(
            tx['شماره حساب'] || ''
        ).trim();

        if (!accountNumber) return;

        const key = accountNumber + '_' + transactionId;

        if (!txMap.has(key)) {
            const transaction = {...tx};

            transaction._memberId = accToIdMap.get(accountNumber) || 0;

            txMap.set(key, transaction);
        }
    });

    const combinedTransactions = Array.from(txMap.values());

    // ----------------------------------------------------
    // 4. ساخت کاربران فقط از اعضای data1.xlsx
    // ----------------------------------------------------

    const usersByUsername = new Map();

    combinedMembers.forEach(member => {
        const username = String(member.karbari || '').trim();
        const password = String(member.ramz || '').trim();

        // هیچ جایگزینی با شماره حساب انجام نمی‌شود.
        if (!username || !password) return;

        if (usersByUsername.has(username)) {
            console.warn(
                '⚠️ نام کاربری تکراری در data1.xlsx:',
                username
            );
            return;
        }

        usersByUsername.set(username, {
            id: member.id,
            username: username,
            password: password,
            role: member.isCouncil ? 'council' : 'member',
            memberId: member.id
        });
    });

    const finalUsers = Array.from(usersByUsername.values());

    // حساب مدیر مانند نسخه قبلی حفظ می‌شود.
    if (!finalUsers.some(user => user.username === 'admin')) {
        finalUsers.push({
            id: 999,
            username: 'admin',
            password: 'admin123',
            role: 'admin',
            memberId: null
        });
    }

    // ----------------------------------------------------
    // 5. گزارش نهایی
    // ----------------------------------------------------

    console.log('✅ بارگذاری اطلاعات به پایان رسید:', {
        memberSource: 'data1.xlsx',
        data1Members: data1.members.length,
        ignoredDataMembers: dataOld.members.length,
        finalMembers: combinedMembers.length,
        dataTransactions: dataOld.transactions.length,
        data1Transactions: data1.transactions.length,
        finalTransactions: combinedTransactions.length,
        finalUsers: finalUsers.length
    });

    return {
        members: combinedMembers,
        transactions: combinedTransactions,
        users: finalUsers
    };
}
// ============================================================
// بارگذاری اطلاعات اصلی
// جلوگیری از دانلود تکراری + بروزرسانی اجباری
// ============================================================

async function loadMainDataWithCache(forceRefresh = false) {

    if (!forceRefresh && window.__mainDataLoadPromise) {
        console.log('♻️ استفاده از بارگذاری موجود');
        return window.__mainDataLoadPromise;
    }

    console.log(
        forceRefresh
            ? '🔄 بروزرسانی اجباری اطلاعات از گیت‌هاب...'
            : '📥 شروع دریافت اطلاعات data1.xlsx و تراکنش‌ها...'
    );

    if (forceRefresh) {
        try {
            sessionStorage.removeItem('sandogh_data_v2');
            sessionStorage.removeItem('sandogh_data_time_v2');

            localStorage.removeItem('sandogh_data_v2');
            localStorage.removeItem('sandogh_data_time_v2');

            clearUsersCache();
        } catch (e) {}
    }

    const promise = loadMainData();

    window.__mainDataLoadPromise = promise;

    try {
        const data = await promise;

        if (!data || !Array.isArray(data.members)) {
            throw new Error('اطلاعات دریافتی معتبر نیست');
        }

        if (data.members.length === 0) {
            throw new Error('فهرست اعضا خالی است');
        }

        console.log(
            '✅ اطلاعات آماده شد. تعداد اعضا: ' + data.members.length
        );

        return data;

    } catch (e) {
        console.error('❌ خطا در دریافت اطلاعات:', e);

        if (window.__mainDataLoadPromise === promise) {
            window.__mainDataLoadPromise = null;
        }

        throw e;
    }
}

// ============================================================
// بارگذاری از Apps Script (fallback)
// آخرین ردیف هر عضو با بزرگ‌ترین ID
// ============================================================

async function parseOneExcelFromAppsScript(url) {

    try {
        const fullUrl = url +
            (url.includes('?') ? '&' : '?') +
            'action=readExcel&_t=' + Date.now();

        const response = await fetch(fullUrl, {
            cache: 'no-cache'
        });

        if (!response.ok) {
            throw new Error('خطای سرور: ' + response.status);
        }

        const json = await response.json();

        if (json.error) {
            console.warn('⚠️ خطای Apps Script:', json.error);

            return {
                members: [],
                transactions: [],
                users: []
            };
        }

        const rows = json.rows || [];

        if (!rows.length) {
            return {
                members: [],
                transactions: [],
                users: []
            };
        }

        const headers = Object.keys(rows[0]);

        const colMap = {
            accountNumber: findCol(['شماره حساب'], headers),
            name: findCol(['name', 'نام'], headers),
            karbari: findCol(['karbari', 'کاربری', 'username'], headers),
            ramz: findCol(['ramz', 'رمز', 'password'], headers),
            id: findCol(['ID', 'id'], headers)
        };

        if (!colMap.accountNumber || !colMap.id) {
            console.warn('⚠️ ستون شماره حساب یا ID در Apps Script پیدا نشد');

            return {
                members: [],
                transactions: [],
                users: []
            };
        }

        // آخرین ردیف هر عضو با بزرگ‌ترین ID
        const latestRows = new Map();

        rows.forEach(row => {
            const account = String(
                row[colMap.accountNumber] || ''
            ).trim();

            if (!account) return;

            const sourceId = parseExcelId(row[colMap.id]);
            const existing = latestRows.get(account);

            if (!existing || sourceId > existing.sourceId) {
                latestRows.set(account, {
                    sourceId: sourceId,
                    row: row
                });
            }
        });

        const membersArr = [];

        latestRows.forEach((item, account) => {
            const row = item.row;

            membersArr.push({
                id: membersArr.length + 1,

                firstName: colMap.name
                    ? String(row[colMap.name] || '').trim()
                    : '',

                accountNumber: account,

                karbari: colMap.karbari
                    ? String(row[colMap.karbari] || '').trim()
                    : '',

                ramz: colMap.ramz
                    ? String(row[colMap.ramz] || '').trim()
                    : ''
            });
        });

        return {
            members: membersArr,
            transactions: [],
            users: []
        };

    } catch (error) {
        console.warn('⚠️ خطای Apps Script:', error.message);

        return {
            members: [],
            transactions: [],
            users: []
        };
    }
}

// ============================================================
// Lazy Data Loading
// ============================================================

var _lazyDataCache = {};

async function loadLazyData(sectionName) {

    if (_lazyDataCache[sectionName]) {
        return _lazyDataCache[sectionName];
    }

    let fileName = null;

    switch (sectionName) {
        case 'reports':
            fileName = 'reports.xlsx';
            break;

        case 'stats':
        case 'infoStats':
            fileName = 'stats.xlsx';
            break;

        case 'club':
            fileName = 'club.xlsx';
            break;

        case 'quizzes':
            fileName = 'quizzes.xlsx';
            break;

        case 'games':
            fileName = 'games.xlsx';
            break;

        case 'access':
            fileName = 'access.xlsx';
            break;

        case 'manageCoins':
            fileName = 'coins.xlsx';
            break;

        case 'family':
            fileName = 'family.xlsx';
            break;

        case 'familyInfo':
            fileName = 'family-info.xlsx';
            break;

        case 'dashboard':
        case 'sms':
            fileName = 'sms.xlsx';
            break;

        case 'requests':
            fileName = 'requests.xlsx';
            break;

        default:
            return null;
    }

    try {
        let data = null;

        if (typeof readExcelFile === 'function') {
            data = await readExcelFile(fileName);

        } else if (typeof loadExcelFromServer === 'function') {
            data = await loadExcelFromServer(fileName);

        } else if (typeof fetchExcelData === 'function') {
            data = await fetchExcelData(fileName);
        }

        _lazyDataCache[sectionName] = data;

        return data;

    } catch (err) {
        console.error(
            'خطا در بارگذاری اطلاعات بخش:',
            sectionName,
            err
        );

        return null;
    }
}

function invalidateLazyData(sectionName) {
    if (sectionName) {
        delete _lazyDataCache[sectionName];
    } else {
        _lazyDataCache = {};
    }
}

window.DataLoader = {
    loadLazyData: loadLazyData,
    invalidateLazyData: invalidateLazyData
};
