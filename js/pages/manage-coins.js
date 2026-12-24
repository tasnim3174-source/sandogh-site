
/* ============================================================
   صندوق اتحاد - تحلیل مدیریتی و گزارش عملکرد
   جایگزین محتوای مدیریت امتیازها
   ============================================================ */

function renderManageCoinsContent() {
    if (!hasCouncilOrAdminAccess()) {
        return `
            <div class="info-box">
                <i class="fas fa-lock"></i> دسترسی محدود
            </div>
            <div class="dashboard-section" style="text-align:center;padding:30px;">
                <i class="fas fa-lock" style="font-size:2.4rem;color:#e53e3e;"></i>
                <p>فقط اعضای شورا و مدیر دسترسی دارند</p>
            </div>
        `;
    }

    const allMembers = Array.isArray(members) ? members : [];
    const allTransactions = Array.isArray(transactions) ? transactions : [];

    const number = value => {
        if (value === null || value === undefined) return 0;
        let s = String(value).replace(/[۰-۹]/g, d =>
            String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        ).replace(/[٠-٩]/g, d =>
            String("٠١٢٣٤٥٦٧٨٩".indexOf(d))
        );
        s = s.replace(/[,\s٬،]/g, "").replace(/[^\d.-]/g, "");
        const n = Number(s);
        return Number.isFinite(n) ? n : 0;
    };

    const normalize = value =>
        String(value ?? "")
            .replace(/[\u200c\u200f\sـ]/g, "")
            .replace(/[ي]/g, "ی")
            .replace(/[ك]/g, "ک")
            .toLowerCase();

    const findField = (obj, candidates) => {
        if (!obj || typeof obj !== "object") return undefined;
        const keys = Object.keys(obj);
        for (const candidate of candidates) {
            const found = keys.find(k =>
                normalize(k) === normalize(candidate)
            );
            if (found !== undefined) return obj[found];
        }
        return undefined;
    };

    const findKey = (obj, patterns) => {
        if (!obj || typeof obj !== "object") return "";
        return Object.keys(obj).find(k =>
            patterns.some(p => normalize(k).includes(normalize(p)))
        ) || "";
    };

    const money = value => fmtNum(Math.round(value || 0));

    const dateInfo = value => {
        if (value === null || value === undefined || value === "") return null;

        if (value instanceof Date && !isNaN(value.getTime())) {
            return {
                month: value.getFullYear() + "/" +
                    String(value.getMonth() + 1).padStart(2, "0"),
                sort: value.getFullYear() * 100 + value.getMonth() + 1
            };
        }

        if (typeof value === "number" && value > 20000 && value < 80000) {
            const d = new Date(Date.UTC(1899, 11, 30) + value * 86400000);
            if (!isNaN(d.getTime())) {
                return {
                    month: d.getUTCFullYear() + "/" +
                        String(d.getUTCMonth() + 1).padStart(2, "0"),
                    sort: d.getUTCFullYear() * 100 + d.getUTCMonth() + 1
                };
            }
        }

        let s = String(value).replace(/[۰-۹]/g, d =>
            String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        ).replace(/[٠-٩]/g, d =>
            String("٠١٢٣٤٥٦٧٨٩".indexOf(d))
        ).trim();

        const match = s.match(/(13\d{2}|14\d{2}|19\d{2}|20\d{2})[\/.-](\d{1,2})/);

        if (match) {
            const year = Number(match[1]);
            const month = Number(match[2]);
            if (month >= 1 && month <= 12) {
                return {
                    month: match[1] + "/" + String(month).padStart(2, "0"),
                    sort: year * 100 + month
                };
            }
        }

        return null;
    };

    // تشخیص ستون‌های اطلاعات تراکنش
    const sample = allTransactions.find(t => t && typeof t === "object") || {};

    const amountKey = findKey(sample, ["مبلغ", "amount", "مبلغ تراکنش"]);
    const dateKey = findKey(sample, ["تاریخ", "date"]);
    const typeKey = findKey(sample, ["نوع تراکنش", "نوع", "شرح تراکنش", "شرح"]);

    const accountKey = findKey(sample, ["شماره حساب", "accountNumber"]);

    const getAmount = tx => {
        if (!amountKey) return 0;
        return Math.abs(number(tx[amountKey]));
    };

    const getType = tx =>
        normalize(typeKey ? tx[typeKey] : "");

    const isDeposit = tx => {
        const t = getType(tx);
        return t.includes("واریز") ||
            t.includes("دریافت") ||
            t.includes("deposit") ||
            t.includes("پرداختعضو");
    };

    const isWithdraw = tx => {
        const t = getType(tx);
        return t.includes("برداشت") ||
            t.includes("withdraw") ||
            t.includes("پرداختوام") ||
            t.includes("پرداخت");
    };

    const getMemberTransactions = member => {
        if (typeof transactionsByMember !== "undefined" &&
            transactionsByMember &&
            typeof transactionsByMember.get === "function") {

            const list = transactionsByMember.get(String(member.id));
            if (Array.isArray(list)) return list;
        }

        return allTransactions.filter(tx => {
            if (String(tx._memberId) === String(member.id)) return true;

            if (accountKey && member.accountNumber) {
                return String(tx[accountKey]) === String(member.accountNumber);
            }

            return false;
        });
    };

    // آمار کل
    const totalMembers = allMembers.length;
    const totalTransactions = allTransactions.length;

    let totalAmount = 0;
    let depositAmount = 0;
    let withdrawAmount = 0;
    let depositCount = 0;
    let withdrawCount = 0;

    const monthly = {};

    allTransactions.forEach(tx => {
        const amount = getAmount(tx);
        const deposit = isDeposit(tx);
        const withdraw = isWithdraw(tx);

        totalAmount += amount;

        if (deposit) {
            depositAmount += amount;
            depositCount++;
        }

        if (withdraw) {
            withdrawAmount += amount;
            withdrawCount++;
        }

        const info = dateKey ? dateInfo(tx[dateKey]) : null;

        if (info) {
            if (!monthly[info.month]) {
                monthly[info.month] = {
                    sort: info.sort,
                    count: 0,
                    amount: 0,
                    deposits: 0,
                    withdrawals: 0
                };
            }

            monthly[info.month].count++;
            monthly[info.month].amount += amount;

            if (deposit) monthly[info.month].deposits += amount;
            if (withdraw) monthly[info.month].withdrawals += amount;
        }
    });

    const monthlyRows = Object.entries(monthly)
        .sort((a, b) => a[1].sort - b[1].sort)
        .slice(-8);

    // تحلیل فعالیت اعضا
    const activity = allMembers.map(member => {
        const txs = getMemberTransactions(member);

        let amount = 0;
        txs.forEach(tx => amount += getAmount(tx));

        return {
            name: member.firstName ||
                member.name ||
                member.fullName ||
                "عضو بدون نام",
            account: member.accountNumber || "",
            count: txs.length,
            amount
        };
    }).sort((a, b) => b.count - a.count || b.amount - a.amount);

    const activeMembers = activity.filter(x => x.count > 0).length;
    const inactiveMembers = totalMembers - activeMembers;
    const topMembers = activity.filter(x => x.count > 0).slice(0, 10);

    // موجودی و بدهی؛ فقط از فیلدهای واقعی موجود
    let balanceTotal = 0;
    let debtTotal = 0;
    let balanceAvailable = false;
    let debtAvailable = false;

    allMembers.forEach(member => {
        let data = member;

        if (typeof getMemberFinancialSnapshot === "function") {
            try {
                const snapshot = getMemberFinancialSnapshot(member);
                if (snapshot && typeof snapshot === "object") {
                    data = { ...member, ...snapshot };
                }
            } catch (e) {}
        }

        const balanceKey = findKey(data, ["موجودی", "balance"]);
        const debtKey = findKey(data, ["بدهی", "loanBalance", "مانده وام"]);

        if (balanceKey) {
            balanceAvailable = true;
            balanceTotal += number(data[balanceKey]);
        }

        if (debtKey) {
            debtAvailable = true;
            debtTotal += number(data[debtKey]);
        }
    });

    const card = (icon, title, value, color, subtitle = "") => `
        <div class="stat-card">
            <div class="stat-icon">
                <i class="fas ${icon}" style="color:${color};"></i>
            </div>
            <div class="stat-value" style="font-size:1.15rem;">
                ${value}
            </div>
            <div class="stat-label">${title}</div>
            ${subtitle ? `<small style="color:var(--text-secondary);">${subtitle}</small>` : ""}
        </div>
    `;

    const monthlyHtml = monthlyRows.length
        ? monthlyRows.reverse().map(([month, d]) => `
            <tr>
                <td>${esc(month)}</td>
                <td>${fmtNum(d.count)}</td>
                <td>${money(d.deposits)}</td>
                <td>${money(d.withdrawals)}</td>
                <td>${money(d.amount)}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="5" style="text-align:center;padding:20px;">
            اطلاعات تاریخ معتبر برای تحلیل ماهانه پیدا نشد.
           </td></tr>`;

    const topHtml = topMembers.length
        ? topMembers.map((m, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${esc(m.name)}</td>
                <td>${esc(m.account)}</td>
                <td style="font-weight:bold;color:var(--gold-color);">
                    ${fmtNum(m.count)}
                </td>
                <td>${money(m.amount)}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="5" style="text-align:center;padding:20px;">
            هنوز فعالیت مالی ثبت‌شده‌ای برای اعضا پیدا نشد.
           </td></tr>`;

    return `
        <div class="info-box" style="background:linear-gradient(135deg,#0d948815,#0891b215);border-right-color:#0d9488;">
            <i class="fas fa-chart-line" style="color:#0d9488;"></i>
            تحلیل مدیریتی و عملکرد صندوق اتحاد
        </div>

        <div class="dashboard-section">
            <h3><i class="fas fa-chart-pie" style="color:#0d9488;"></i>
                نمای کلی صندوق
            </h3>

            <div class="stats-grid">
                ${card("fa-users", "کل اعضا", fmtNum(totalMembers), "#0d9488")}
                ${card("fa-exchange-alt", "کل تراکنش‌ها", fmtNum(totalTransactions), "#3b82f6")}
                ${card("fa-user-check", "اعضای دارای فعالیت مالی", fmtNum(activeMembers), "#16a34a")}
                ${card("fa-user-clock", "اعضای بدون تراکنش", fmtNum(inactiveMembers), "#f59e0b")}
            </div>
        </div>

        <div class="dashboard-section">
            <h3><i class="fas fa-money-bill-wave" style="color:#16a34a;"></i>
                گردش مالی ثبت‌شده
            </h3>

            <div class="stats-grid">
                ${card("fa-coins", "مجموع مبالغ تراکنش‌ها", money(totalAmount), "#0d9488")}
                ${card("fa-arrow-circle-down", "مجموع واریزها", money(depositAmount), "#16a34a", fmtNum(depositCount) + " تراکنش")}
                ${card("fa-arrow-circle-up", "مجموع برداشت‌ها", money(withdrawAmount), "#e67e22", fmtNum(withdrawCount) + " تراکنش")}
            </div>

            <div style="font-size:0.78rem;color:var(--text-secondary);margin-top:12px;">
                ${amountKey
                    ? "مبالغ از ستون «" + esc(amountKey) + "» محاسبه شده‌اند."
                    : "ستون مبلغ در اطلاعات تراکنش‌ها شناسایی نشد."}
            </div>
        </div>

        <div class="dashboard-section">
            <h3><i class="fas fa-wallet" style="color:#2563eb;"></i>
                وضعیت مالی اعضا
            </h3>

            <div class="stats-grid">
                ${card("fa-wallet", "مجموع موجودی اعضا",
                    balanceAvailable ? money(balanceTotal) : "اطلاعات موجود نیست",
                    "#2563eb")}
                ${card("fa-file-invoice-dollar", "مجموع بدهی اعضا",
                    debtAvailable ? money(debtTotal) : "اطلاعات موجود نیست",
                    "#dc2626")}
            </div>
        </div>

        <div class="dashboard-section">
            <h3><i class="fas fa-chart-bar" style="color:#8b5cf6;"></i>
                روند ماهانه فعالیت مالی
            </h3>

            <div style="overflow-x:auto;">
                <table class="access-table" style="min-width:520px;">
                    <thead>
                        <tr>
                            <th>ماه</th>
                            <th>تعداد تراکنش</th>
                            <th>واریز</th>
                            <th>برداشت</th>
                            <th>مجموع گردش</th>
                        </tr>
                    </thead>
                    <tbody>${monthlyHtml}</tbody>
                </table>
            </div>

            <small style="color:var(--text-secondary);">
                ${dateKey
                    ? "مبنای تحلیل زمانی: " + esc(dateKey)
                    : "ستون تاریخ در تراکنش‌ها شناسایی نشد."}
            </small>
        </div>

        <div class="dashboard-section">
            <h3><i class="fas fa-trophy" style="color:#f59e0b;"></i>
                اعضای دارای بیشترین فعالیت مالی
            </h3>

            <div style="overflow-x:auto;">
                <table class="access-table" style="min-width:480px;">
                    <thead>
                        <tr>
                            <th>رتبه</th>
                            <th>نام عضو</th>
                            <th>شماره حساب</th>
                            <th>تعداد تراکنش</th>
                            <th>مجموع مبالغ</th>
                        </tr>
                    </thead>
                    <tbody>${topHtml}</tbody>
                </table>
            </div>
        </div>

        <div class="dashboard-section">
            <h3><i class="fas fa-info-circle" style="color:#0d9488;"></i>
                توضیحات گزارش
            </h3>

            <ul style="font-size:0.82rem;line-height:2;color:var(--text-secondary);padding-right:20px;">
                <li>گزارش بر اساس اطلاعات بارگذاری‌شده برنامه تهیه شده است.</li>
                <li>فعالیت اعضا بر اساس تعداد تراکنش‌های متصل به حساب آن‌ها محاسبه شده است.</li>
                <li>مجموع گردش مالی به معنی موجودی فعلی صندوق نیست.</li>
                <li>برای مقایسه دقیق‌تر دوره‌ها، وجود تاریخ معتبر در سوابق ضروری است.</li>
            </ul>
        </div>
    `;
}
