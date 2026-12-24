```javascript
/* ============================================================
   صندوق اتحاد - داشبورد مالی و مدیریتی شورا
   جایگزین کامل تابع renderManageCoinsContent()
   منبع اطلاعات: data1.xlsx + data.json.gz
   بدون نمایش اطلاعات فردی اعضا
   ============================================================ */

function renderManageCoinsContent() {

    if (!hasCouncilOrAdminAccess()) {
        return `
            <div class="info-box">
                <i class="fas fa-lock"></i>
                دسترسی محدود
            </div>
            <div class="dashboard-section" style="text-align:center;padding:30px;">
                <i class="fas fa-lock"
                   style="font-size:2.5rem;color:#e53e3e;"></i>
                <p>فقط اعضای شورا و مدیر به این قسمت دسترسی دارند.</p>
            </div>
        `;
    }

    // --------------------------------------------------------
    // ابزارهای کمکی
    // --------------------------------------------------------

    const number = value => {
        if (typeof parseNum === 'function') {
            return Number(parseNum(value)) || 0;
        }

        return Number(
            String(value ?? '')
                .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
                .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
                .replace(/[,\u060C٬\s]/g, '')
        ) || 0;
    };

    const money = value => {
        return number(value).toLocaleString('fa-IR') + ' ریال';
    };

    const count = value => {
        return number(value).toLocaleString('fa-IR');
    };

    const safeArray = Array.isArray(transactions)
        ? transactions
        : [];

    const allMembers = Array.isArray(members)
        ? members
        : [];

    // --------------------------------------------------------
    // تشخیص دسترسی به اطلاعات کامل اعضا
    // --------------------------------------------------------

    const fullMembers = allMembers.filter(m => m && m.accountNumber);

    const fullTransactions = safeArray.filter(tx =>
        tx && tx['شماره حساب']
    );

    // --------------------------------------------------------
    // آخرین تراکنش هر حساب
    // --------------------------------------------------------

    const latestByAccount = new Map();

    fullTransactions.forEach(tx => {

        const account = String(tx['شماره حساب'] || '').trim();

        if (!account) return;

        const id = number(
            tx._transactionId || tx.ID
        );

        const previous = latestByAccount.get(account);

        if (!previous || id >= previous.id) {
            latestByAccount.set(account, {
                id,
                tx
            });
        }
    });

    // --------------------------------------------------------
    // اطلاعات مالی جاری از آخرین تراکنش‌ها
    // --------------------------------------------------------

    const latestTransactions = Array.from(
        latestByAccount.values()
    ).map(item => item.tx);

    const totalBalance = latestTransactions.reduce(
        (sum, tx) => sum + number(tx['موجودی']),
        0
    );

    const totalLoanBalance = latestTransactions.reduce(
        (sum, tx) => sum + number(tx['مانده وام']),
        0
    );

    const totalPaidInstallments = latestTransactions.reduce(
        (sum, tx) => sum + number(tx['تعداد قسط پرداخت شده']),
        0
    );

    const totalRemainingInstallments = latestTransactions.reduce(
        (sum, tx) => sum + number(tx['تعداد قسط مانده']),
        0
    );

    const totalOverdueInstallments = latestTransactions.reduce(
        (sum, tx) => sum + number(tx['تعداد قسط معوقه']),
        0
    );

    // --------------------------------------------------------
    // اطلاعات وام از آخرین اطلاعات اعضا
    // --------------------------------------------------------

    const totalLoanReceived = fullMembers.reduce(
        (sum, m) => sum + number(m.loanReceivedAmount),
        0
    );

    const totalLoanApproved = fullMembers.reduce(
        (sum, m) => sum + number(m.mabVam1),
        0
    );

    const activeLoans = fullMembers.filter(m =>
        number(m.loanBalance) > 0
    ).length;

    const settledLoans = fullMembers.filter(m =>
        number(m.loanBalance) <= 0 &&
        number(m.loanReceivedAmount) > 0
    ).length;

    // --------------------------------------------------------
    // مقرری ماهانه مصوب
    // --------------------------------------------------------

    const monthlyApproved = fullMembers.reduce(
        (sum, m) => sum + number(m.monthlySalaryApproved),
        0
    );

    const monthlyAssigned = fullMembers.reduce(
        (sum, m) => sum + number(m.monthlySalary),
        0
    );

    // --------------------------------------------------------
    // ابزار تاریخ
    // --------------------------------------------------------

    function normalizeDate(value) {

        if (!value) return null;

        let s = String(value).trim();

        const digits = '۰۱۲۳۴۵۶۷۸۹';

        s = s.replace(/[۰-۹]/g, d => digits.indexOf(d));
        s = s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

        const match = s.match(
            /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/
        );

        if (!match) return null;

        return {
            year: Number(match[1]),
            month: Number(match[2]),
            day: Number(match[3])
        };
    }

    const currentDate = new Date();

    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    // --------------------------------------------------------
    // تحلیل گردش مالی ماهانه
    // --------------------------------------------------------

    const monthlyData = new Map();

    let totalTransactionAmount = 0;
    let totalInstallmentReceived = 0;
    let totalDeposits = 0;

    fullTransactions.forEach(tx => {

        const date = normalizeDate(tx['تاریخ تراکنش']);

        if (!date) return;

        const key = date.year + '/' + String(date.month).padStart(2, '0');

        if (!monthlyData.has(key)) {
            monthlyData.set(key, {
                year: date.year,
                month: date.month,
                transactionAmount: 0,
                installmentAmount: 0,
                depositAmount: 0,
                count: 0
            });
        }

        const item = monthlyData.get(key);

        const transactionAmount = number(tx['مبلغ تراکنش']);
        const installmentAmount = number(tx['مبلغ قسط واریزی']);
        const depositAmount = number(tx['جمع واریزی']);

        item.transactionAmount += transactionAmount;
        item.installmentAmount += installmentAmount;
        item.depositAmount += depositAmount;
        item.count++;

        totalTransactionAmount += transactionAmount;
        totalInstallmentReceived += installmentAmount;
        totalDeposits += depositAmount;
    });

    const monthlyRows = Array.from(monthlyData.values())
        .sort((a, b) =>
            a.year - b.year || a.month - b.month
        );

    const last12Months = monthlyRows.slice(-12);

    // --------------------------------------------------------
    // مقرری‌های ثبت‌شده در ماه جاری
    // توجه: مقرری ماهانه یک مقدار ثبت‌شده است، نه الزاماً وصولی.
    // --------------------------------------------------------

    const currentMonthTransactions = fullTransactions.filter(tx => {

        const date = normalizeDate(tx['تاریخ تراکنش']);

        return date &&
            date.year === currentYear &&
            date.month === currentMonth;
    });

    const currentMonthSalary = currentMonthTransactions.reduce(
        (sum, tx) => sum + number(tx['مقرری ماهانه']),
        0
    );

    const currentMonthInstallments = currentMonthTransactions.reduce(
        (sum, tx) => sum + number(tx['مبلغ قسط واریزی']),
        0
    );

    const currentMonthDeposits = currentMonthTransactions.reduce(
        (sum, tx) => sum + number(tx['جمع واریزی']),
        0
    );

    // --------------------------------------------------------
    // وضعیت کیفیت داده‌ها
    // --------------------------------------------------------

    const hasFullMemberData =
        fullMembers.length > 0 &&
        latestByAccount.size > 0;

    const hasHistory =
        fullTransactions.length > 0;

    // --------------------------------------------------------
    // هشدارها
    // --------------------------------------------------------

    const alerts = [];

    if (totalOverdueInstallments > 0) {
        alerts.push({
            type: 'danger',
            icon: 'fa-exclamation-triangle',
            title: 'اقساط معوق',
            text: count(totalOverdueInstallments) +
                ' قسط معوق در اطلاعات ثبت شده است.'
        });
    }

    if (totalLoanBalance > 0) {
        alerts.push({
            type: 'warning',
            icon: 'fa-money-bill-wave',
            title: 'مطالبات وام',
            text: 'مانده وام‌های ثبت‌شده: ' +
                money(totalLoanBalance)
        });
    }

    if (!hasHistory) {
        alerts.push({
            type: 'warning',
            icon: 'fa-database',
            title: 'تاریخچه تراکنش‌ها',
            text: 'اطلاعات تراکنش برای تحلیل روند مالی در دسترس نیست.'
        });
    }

    if (!hasFullMemberData) {
        alerts.push({
            type: 'warning',
            icon: 'fa-database',
            title: 'اطلاعات کامل صندوق',
            text: 'اطلاعات کامل مالی اعضا برای محاسبه کل صندوق در دسترس نیست.'
        });
    }

    if (!alerts.length) {
        alerts.push({
            type: 'success',
            icon: 'fa-check-circle',
            title: 'وضعیت هشدارها',
            text: 'در اطلاعات فعلی مورد هشدار قابل شناسایی نیست.'
        });
    }

    // --------------------------------------------------------
    // ساخت کارت
    // --------------------------------------------------------

    function statCard(icon, title, value, color, subtitle) {

        return `
            <div class="stat-card"
                 style="border-top:3px solid ${color};">

                <div class="stat-icon">
                    <i class="fas ${icon}"
                       style="color:${color};"></i>
                </div>

                <div class="stat-value"
                     style="font-size:0.95rem;">
                    ${value}
                </div>

                <div class="stat-label">
                    ${title}
                </div>

                <div style="font-size:0.68rem;color:var(--text-secondary);margin-top:5px;">
                    ${subtitle || ''}
                </div>

            </div>
        `;
    }

    // --------------------------------------------------------
    // نمودار ساده با CSS
    // --------------------------------------------------------

    function renderBarChart(items) {

        if (!items.length) {
            return `
                <div class="info-box">
                    اطلاعات تاریخی کافی برای رسم نمودار وجود ندارد.
                </div>
            `;
        }

        const maxValue = Math.max(
            1,
            ...items.map(item => item.depositAmount)
        );

        return `
            <div style="
                display:flex;
                align-items:flex-end;
                gap:8px;
                height:170px;
                overflow-x:auto;
                padding:12px 4px;
                border-bottom:1px solid var(--border-color);
            ">

                ${items.map(item => {

                    const height = Math.max(
                        3,
                        (item.depositAmount / maxValue) * 125
                    );

                    return `
                        <div style="
                            min-width:38px;
                            flex:1;
                            display:flex;
                            flex-direction:column;
                            justify-content:flex-end;
                            align-items:center;
                            gap:6px;
                            height:100%;
                        ">

                            <div style="
                                font-size:0.55rem;
                                color:var(--text-secondary);
                                white-space:nowrap;
                            ">
                                ${count(item.depositAmount)}
                            </div>

                            <div style="
                                height:${height}px;
                                width:70%;
                                min-width:14px;
                                background:linear-gradient(180deg,#10b981,#059669);
                                border-radius:6px 6px 2px 2px;
                            "></div>

                            <div style="
                                font-size:0.65rem;
                                white-space:nowrap;
                                color:var(--text-secondary);
                            ">
                                ${item.month}/${String(item.year).slice(-2)}
                            </div>

                        </div>
                    `;

                }).join('')}

            </div>
        `;
    }

    // --------------------------------------------------------
    // جدول ماهانه
    // --------------------------------------------------------

    const monthlyTable = last12Months.length
        ? `
            <div style="overflow-x:auto;">
                <table class="access-table"
                       style="min-width:520px;width:100%;">

                    <thead>
                        <tr>
                            <th>ماه</th>
                            <th>مبلغ تراکنش</th>
                            <th>مبلغ اقساط</th>
                            <th>جمع واریزی</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${last12Months.slice().reverse().map(item => `
                            <tr>
                                <td>${item.year}/${item.month}</td>
                                <td>${money(item.transactionAmount)}</td>
                                <td>${money(item.installmentAmount)}</td>
                                <td>${money(item.depositAmount)}</td>
                            </tr>
                        `).join('')}
                    </tbody>

                </table>
            </div>
        `
        : `
            <div class="info-box">
                اطلاعات ماهانه قابل نمایش نیست.
            </div>
        `;

    // --------------------------------------------------------
    // هشدارهای مدیریتی
    // --------------------------------------------------------

    const alertsHtml = alerts.map(alert => {

        const color = alert.type === 'danger'
            ? '#dc2626'
            : alert.type === 'warning'
                ? '#d97706'
                : '#059669';

        return `
            <div style="
                display:flex;
                gap:12px;
                align-items:flex-start;
                padding:13px;
                margin-bottom:9px;
                border-radius:12px;
                background:${color}12;
                border-right:4px solid ${color};
            ">

                <i class="fas ${alert.icon}"
                   style="color:${color};font-size:1.2rem;margin-top:3px;"></i>

                <div>
                    <div style="font-weight:bold;color:${color};">
                        ${alert.title}
                    </div>

                    <div style="
                        font-size:0.8rem;
                        color:var(--text-secondary);
                        margin-top:5px;
                    ">
                        ${alert.text}
                    </div>
                </div>

            </div>
        `;

    }).join('');

    // --------------------------------------------------------
    // خروجی نهایی داشبورد
    // --------------------------------------------------------

    return `

        <div class="info-box"
             style="
                background:linear-gradient(135deg,#0f766e18,#10b98118);
                border-right-color:#10b981;
             ">

            <i class="fas fa-chart-line"
               style="color:#10b981;"></i>

            داشبورد مالی و مدیریتی صندوق اتحاد

        </div>

        <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            flex-wrap:wrap;
            gap:8px;
            margin:12px 0;
        ">

            <div style="font-weight:bold;">
                <i class="fas fa-calendar-alt"></i>
                گزارش وضعیت صندوق
            </div>

            <div style="
                font-size:0.7rem;
                color:var(--text-secondary);
            ">
                آخرین اطلاعات بارگذاری‌شده
            </div>

        </div>

        <!-- وضعیت کلی صندوق -->

        <div class="dashboard-section"
             style="border-right-color:#0d9488;">

            <h3>
                <i class="fas fa-university"
                   style="color:#0d9488;"></i>
                وضعیت کلی صندوق
            </h3>

            <div class="stats-grid"
                 style="grid-template-columns:repeat(2,minmax(0,1fr));">

                ${statCard(
                    'fa-wallet',
                    'مجموع موجودی ثبت‌شده',
                    hasFullMemberData ? money(totalBalance) : 'نامشخص',
                    '#059669',
                    'جمع موجودی آخرین رکوردهای حساب‌ها'
                )}

                ${statCard(
                    'fa-hand-holding-usd',
                    'مطالبات وام',
                    hasFullMemberData ? money(totalLoanBalance) : 'نامشخص',
                    '#d97706',
                    'مجموع مانده وام‌های ثبت‌شده'
                )}

                ${statCard(
                    'fa-arrow-down',
                    'جمع مبالغ تراکنش',
                    hasHistory ? money(totalTransactionAmount) : 'نامشخص',
                    '#2563eb',
                    'بر اساس ستون مبلغ تراکنش'
                )}

                ${statCard(
                    'fa-coins',
                    'جمع واریزی ثبت‌شده',
                    hasHistory ? money(totalDeposits) : 'نامشخص',
                    '#7c3aed',
                    'بر اساس ستون جمع واریزی'
                )}

            </div>

        </div>

        <!-- مقرری‌ها -->

        <div class="dashboard-section"
             style="border-right-color:#2563eb;">

            <h3>
                <i class="fas fa-calendar-check"
                   style="color:#2563eb;"></i>
                وضعیت مقرری‌ها
            </h3>

            <div class="stats-grid"
                 style="grid-template-columns:repeat(2,minmax(0,1fr));">

                ${statCard(
                    'fa-file-invoice-dollar',
                    'مقرری ماهانه مصوب',
                    hasFullMemberData ? money(monthlyApproved) : 'نامشخص',
                    '#2563eb',
                    'جمع مقرری مصوب'
                )}

                ${statCard(
                    'fa-wallet',
                    'مقرری ماهانه ثبت‌شده',
                    hasFullMemberData ? money(monthlyAssigned) : 'نامشخص',
                    '#0891b2',
                    'جمع مقرری آخرین اطلاعات اعضا'
                )}

                ${statCard(
                    'fa-calendar-day',
                    'مقرری ثبت‌شده در ماه جاری',
                    hasHistory ? money(currentMonthSalary) : 'نامشخص',
                    '#7c3aed',
                    'بر اساس تاریخ تراکنش'
                )}

                ${statCard(
                    'fa-chart-line',
                    'واریزی ماه جاری',
                    hasHistory ? money(currentMonthDeposits) : 'نامشخص',
                    '#059669',
                    'جمع واریزی‌های ثبت‌شده در ماه جاری'
                )}

            </div>

            <div class="info-box" style="margin-top:12px;">
                <i class="fas fa-info-circle"></i>
                مقرری ثبت‌شده الزاماً به معنی مقرری وصول‌شده نیست.
                برای محاسبه دقیق معوقات مقرری، باید اطلاعات پرداخت و بدهی
                به‌صورت مجزا مشخص باشد.
            </div>

        </div>

        <!-- وام‌ها -->

        <div class="dashboard-section"
             style="border-right-color:#d97706;">

            <h3>
                <i class="fas fa-hand-holding-usd"
                   style="color:#d97706;"></i>
                وضعیت وام‌ها
            </h3>

            <div class="stats-grid"
                 style="grid-template-columns:repeat(2,minmax(0,1fr));">

                ${statCard(
                    'fa-money-bill-wave',
                    'کل مبلغ وام دریافتی ثبت‌شده',
                    hasFullMemberData ? money(totalLoanReceived) : 'نامشخص',
                    '#059669',
                    'مجموع مبلغ وام دریافتی'
                )}

                ${statCard(
                    'fa-file-invoice',
                    'مبلغ وام مصوب',
                    hasFullMemberData ? money(totalLoanApproved) : 'نامشخص',
                    '#2563eb',
                    'مجموع مبلغ وام مصوبه'
                )}

                ${statCard(
                    'fa-hourglass-half',
                    'وام‌های دارای مانده',
                    hasFullMemberData ? count(activeLoans) : 'نامشخص',
                    '#d97706',
                    'تعداد قراردادهای دارای مانده'
                )}

                ${statCard(
                    'fa-check-circle',
                    'وام‌های تسویه‌شده',
                    hasFullMemberData ? count(settledLoans) : 'نامشخص',
                    '#059669',
                    'بر اساس اطلاعات ثبت‌شده'
                )}

            </div>

        </div>

        <!-- اقساط -->

        <div class="dashboard-section"
             style="border-right-color:#9333ea;">

            <h3>
                <i class="fas fa-receipt"
                   style="color:#9333ea;"></i>
                وضعیت اقساط
            </h3>

            <div class="stats-grid"
                 style="grid-template-columns:repeat(2,minmax(0,1fr));">

                ${statCard(
                    'fa-check-circle',
                    'اقساط پرداخت‌شده',
                    hasFullMemberData ? count(totalPaidInstallments) : 'نامشخص',
                    '#059669',
                    'تعداد اقساط ثبت‌شده به‌عنوان پرداخت‌شده'
                )}

                ${statCard(
                    'fa-hourglass-half',
                    'اقساط باقی‌مانده',
                    hasFullMemberData ? count(totalRemainingInstallments) : 'نامشخص',
                    '#2563eb',
                    'تعداد اقساط باقی‌مانده'
                )}

                ${statCard(
                    'fa-exclamation-circle',
                    'اقساط معوق',
                    hasFullMemberData ? count(totalOverdueInstallments) : 'نامشخص',
                    '#dc2626',
                    'تعداد اقساط معوق ثبت‌شده'
                )}

                ${statCard(
                    'fa-money-bill',
                    'مبلغ قسط واریزی ماه جاری',
                    hasHistory ? money(currentMonthInstallments) : 'نامشخص',
                    '#7c3aed',
                    'بر اساس تراکنش‌های ماه جاری'
                )}

            </div>

            <div class="info-box" style="margin-top:12px;">
                <i class="fas fa-info-circle"></i>
                مبلغ دقیق اقساط معوق و تاریخ سررسیدها در ساختار فعلی
                به‌صورت کامل قابل محاسبه نیست.
            </div>

        </div>

        <!-- گردش مالی -->

        <div class="dashboard-section"
             style="border-right-color:#0891b2;">

            <h3>
                <i class="fas fa-chart-area"
                   style="color:#0891b2;"></i>
                گردش مالی صندوق
            </h3>

            <div class="stats-grid"
                 style="grid-template-columns:repeat(2,minmax(0,1fr));">

                ${statCard(
                    'fa-money-bill-transfer',
                    'جمع مبلغ تراکنش‌ها',
                    hasHistory ? money(totalTransactionAmount) : 'نامشخص',
                    '#2563eb',
                    'مجموع ستون مبلغ تراکنش'
                )}

                ${statCard(
                    'fa-coins',
                    'جمع مبالغ قسط واریزی',
                    hasHistory ? money(totalInstallmentReceived) : 'نامشخص',
                    '#059669',
                    'مجموع ستون مبلغ قسط واریزی'
                )}

                ${statCard(
                    'fa-calendar-check',
                    'واریزی ماه جاری',
                    hasHistory ? money(currentMonthDeposits) : 'نامشخص',
                    '#7c3aed',
                    'مجموع ستون جمع واریزی'
                )}

                ${statCard(
                    'fa-list',
                    'تعداد تراکنش‌های دارای تاریخ',
                    hasHistory ? count(monthlyRows.reduce((s, m) => s + m.count, 0)) : 'نامشخص',
                    '#0891b2',
                    'تراکنش‌های دارای تاریخ معتبر'
                )}

            </div>

            <div style="margin-top:18px;font-weight:bold;">
                روند ماهانه جمع واریزی‌ها
            </div>

            ${renderBarChart(last12Months)}

            <div style="margin-top:18px;font-weight:bold;">
                گزارش ماهانه
            </div>

            ${monthlyTable}

        </div>

        <!-- هشدارها -->

        <div class="dashboard-section"
             style="border-right-color:#dc2626;">

            <h3>
                <i class="fas fa-bell"
                   style="color:#dc2626;"></i>
                هشدارهای مدیریتی
            </h3>

            ${alertsHtml}

        </div>

        <!-- توضیح شفافیت محاسبات -->

        <div class="dashboard-section"
             style="border-right-color:#64748b;">

            <h3>
                <i class="fas fa-shield-alt"
                   style="color:#64748b;"></i>
                وضعیت اعتبار گزارش
            </h3>

            <div style="
                font-size:0.8rem;
                line-height:2;
                color:var(--text-secondary);
            ">

                <div>
                    <i class="fas fa-check-circle" style="color:#059669;"></i>
                    مرجع اطلاعات اعضا: data1.xlsx
                </div>

                <div>
                    <i class="fas fa-check-circle" style="color:#059669;"></i>
                    انتخاب آخرین رکورد هر حساب بر اساس ID
                </div>

                <div>
                    <i class="fas fa-check-circle" style="color:#059669;"></i>
                    استفاده از ستون‌های مالی واقعی اکسل
                </div>

                <div>
                    <i class="fas fa-check-circle" style="color:#059669;"></i>
                    عدم نمایش اطلاعات شخصی اعضا
                </div>

                <div>
                    <i class="fas fa-info-circle" style="color:#d97706;"></i>
                    محاسبه دارایی، بدهی و خالص سرمایه صندوق
                    نیازمند تفکیک حسابداری ورودی‌ها و خروجی‌هاست.
                </div>

            </div>

        </div>

    `;
}
```
