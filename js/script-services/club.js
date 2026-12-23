
/* ============================================================
   صندوق اتحاد - باشگاه امتیازات و فروشگاه
   نسخه 3.0
   اصلاح بارگذاری، نمایش امتیازات، تاریخچه و فروشگاه
   ============================================================ */


/* ============================================================
   دریافت تاریخچه امتیازات و محصولات فروشگاه
   ============================================================ */

async function loadClubFromAdmin() {

    if (!currentUser || !currentUser.accountNumber) {
        console.warn('شماره حساب عضو مشخص نیست.');
        return;
    }

    // شماره حساب برای دریافت سوابق امتیازات
    const accountNumber = String(currentUser.accountNumber);

    // شناسه داخلی برای ذخیره محلی اطلاعات
    const localMemberId = String(currentUser.memberId);

    // دریافت تاریخچه امتیازات
    try {

        const response = await fetch(
            SHOP_URL +
            '?action=getPointsHistory&user=' +
            encodeURIComponent(accountNumber) +
            '&_=' + Date.now(),
            { cache: 'no-store' }
        );

        if (!response.ok) {
            throw new Error('خطا در دریافت تاریخچه امتیازات');
        }

        const data = await response.json();

        if (!data || !Array.isArray(data.history)) {
            throw new Error('ساختار تاریخچه امتیازات معتبر نیست');
        }

        coinHistory = data.history.map(function (x) {

            return {
                date: x.date || x.createdAt || x.timestamp || '',
                amount: Number(x.points) || 0,
                reason: x.reason || '',
                detail: x.detail || x.description || ''
            };

        });

        userCoins = coinHistory.reduce(function (sum, x) {

            return sum + (Number(x.amount) || 0);

        }, 0);

        localStorage.setItem(
            'sandogh_coins_' + localMemberId,
            String(userCoins)
        );

        localStorage.setItem(
            'sandogh_coinHistory_' + localMemberId,
            JSON.stringify(coinHistory)
        );

        console.log(
            'باشگاه: تاریخچه امتیازات دریافت شد.',
            coinHistory.length,
            'رکورد؛ مجموع:',
            userCoins
        );

    } catch (e) {

        console.error('خطا در دریافت امتیازات باشگاه:', e);
        throw e;

    }


    // دریافت محصولات فروشگاه
    try {

        const response = await fetch(
            SHOP_URL +
            '?action=getShopProducts&_=' + Date.now(),
            { cache: 'no-store' }
        );

        if (!response.ok) {
            throw new Error('خطا در دریافت محصولات فروشگاه');
        }

        const data = await response.json();

        if (!data || !Array.isArray(data.products)) {
            throw new Error('ساختار محصولات فروشگاه معتبر نیست');
        }

        window.SHOP_PRODUCTS = data.products;

        console.log(
            'باشگاه: محصولات فروشگاه دریافت شد.',
            window.SHOP_PRODUCTS.length
        );

    } catch (e) {

        console.error('خطا در دریافت محصولات فروشگاه:', e);
        throw e;

    }

}


/* ============================================================
   نمایش محتوای باشگاه امتیازات
   ============================================================ */

window.renderClubContent = function renderClubContent() {

    const products = Array.isArray(window.SHOP_PRODUCTS)
        ? window.SHOP_PRODUCTS
        : [];

    const history = Array.isArray(coinHistory)
        ? coinHistory
        : [];

    const purchases = Array.isArray(userPurchases)
        ? userPurchases
        : [];

    let tabContent = '';


    /* ---------------- فروشگاه ---------------- */

    if (currentClubTab === 'shop') {

        tabContent = `
            <div class="club-section">

                <h3 style="font-size:0.9rem;margin-bottom:8px;display:flex;align-items:center;gap:6px;color:var(--text-primary);">
                    <i class="fas fa-store" style="color:var(--gold-color);"></i>
                    فروشگاه
                </h3>

                <div class="coin-display">
                    <i class="fas fa-coins"></i>
                    <div>
                        <div style="font-size:0.65rem;color:var(--text-secondary);">
                            امتیازهای شما
                        </div>
                        <div class="coin-amount">
                            ${fmtNum(userCoins)}
                        </div>
                    </div>
                </div>

                <div class="shop-grid">

                    ${products.length === 0

                        ? '<p style="text-align:center;padding:12px;color:var(--text-secondary);font-size:0.75rem;">فروشگاه خالی است</p>'

                        : products.map(p => `

                            <div class="shop-card">

                                <div class="shop-card-title">
                                    ${esc(p.name)}
                                </div>

                                <div style="font-size:0.65rem;color:var(--text-secondary);margin-bottom:4px;">
                                    ${esc(p.description || 'بدون توضیحات')}
                                </div>

                                <div class="shop-card-price">
                                    <i class="fas fa-coins"></i>
                                    ${fmtNum(p.price)} امتیاز
                                </div>

                                <button
                                    class="btn-small success-btn"
                                    onclick="buyProduct('${esc(p.shenaseh)}','${esc(p.name)}',${p.price})"
                                    ${p.stock <= 0 ? 'disabled' : ''}
                                    style="font-size:0.65rem;padding:6px 14px;min-height:32px;"
                                >
                                    خرید
                                </button>

                            </div>

                        `).join('')

                    }

                </div>

            </div>
        `;


    /* ---------------- خریدهای من ---------------- */

    } else if (currentClubTab === 'purchases') {

        tabContent = `
            <div class="club-section">

                <h3 style="font-size:0.9rem;margin-bottom:8px;color:var(--text-primary);">
                    <i class="fas fa-receipt" style="color:var(--gold-color);"></i>
                    خریدهای شما
                </h3>

                ${
                    purchases.length === 0

                    ? '<p style="text-align:center;padding:12px;color:var(--text-secondary);font-size:0.75rem;">هنوز خریدی نکرده‌اید</p>'

                    : purchases.slice().reverse().map(p => `

                        <div class="coin-history-item">

                            <div>

                                <div style="font-weight:bold;font-size:0.8rem;color:var(--text-primary);">
                                    ${esc(p.productName)}
                                </div>

                                <div style="font-size:0.6rem;color:var(--text-secondary);">
                                    ${esc(p.date || '')}
                                </div>

                                <div style="font-size:0.55rem;color:var(--gradient-start);">
                                    ${esc(p.orderCode || '')}
                                </div>

                            </div>

                            <div style="font-weight:bold;color:var(--gold-color);font-size:0.8rem;">
                                ${fmtNum(p.price)} امتیاز
                            </div>

                        </div>

                    `).join('')

                }

            </div>
        `;


    /* ---------------- تاریخچه امتیازات ---------------- */

    } else if (currentClubTab === 'coins') {

        tabContent = `
            <div class="club-section">

                <h3 style="font-size:0.9rem;margin-bottom:8px;color:var(--text-primary);">
                    <i class="fas fa-coins" style="color:var(--gold-color);"></i>
                    تاریخچه امتیازات
                </h3>

                <div class="coin-display">

                    <i class="fas fa-coins"></i>

                    <div>

                        <div style="font-size:0.65rem;color:var(--text-secondary);">
                            امتیازهای شما
                        </div>

                        <div class="coin-amount">
                            ${fmtNum(userCoins)}
                        </div>

                    </div>

                </div>

                ${
                    history.length === 0

                    ? '<p style="text-align:center;padding:12px;color:var(--text-secondary);font-size:0.75rem;">هنوز امتیازی دریافت نکرده‌اید</p>'

                    : history.slice().reverse().map(item => {

                        const amount = Number(item.amount) || 0;

                        const displayAmount = amount < 0
                            ? amount
                            : '+' + amount;

                        const color = amount < 0
                            ? 'var(--danger-color)'
                            : 'var(--success-color)';

                        const parsedDate = item.date
                            ? new Date(item.date)
                            : null;

                        const dateText = parsedDate &&
                            !isNaN(parsedDate.getTime())
                            ? parsedDate.toLocaleDateString('fa-IR')
                            : '';

                        return `

                            <div class="coin-history-item">

                                <div>

                                    <div style="font-weight:bold;font-size:0.8rem;color:var(--text-primary);">
                                        ${esc(item.reason)}
                                    </div>

                                    <div style="font-size:0.6rem;color:var(--text-secondary);">
                                        ${esc(item.detail || '')}
                                    </div>

                                    <div style="font-size:0.55rem;color:var(--text-muted);">
                                        ${esc(dateText)}
                                    </div>

                                </div>

                                <div style="color:${color};font-weight:bold;font-size:0.8rem;">
                                    ${displayAmount}
                                </div>

                            </div>

                        `;

                    }).join('')

                }

            </div>
        `;

    }


    /* ---------------- قالب اصلی باشگاه ---------------- */

    return `

        <div class="info-box">
            <i class="fas fa-star"></i>
            باشگاه امتیازات
        </div>

        <div class="club-tabs">

            <div
                class="club-tab ${currentClubTab === 'shop' ? 'active' : ''}"
                onclick="selectClubTab('shop')"
            >
                فروشگاه
            </div>

            <div
                class="club-tab ${currentClubTab === 'purchases' ? 'active' : ''}"
                onclick="selectClubTab('purchases')"
            >
                خریدها
            </div>

            <div
                class="club-tab ${currentClubTab === 'coins' ? 'active' : ''}"
                onclick="selectClubTab('coins')"
            >
                تاریخچه
            </div>

        </div>

        <div id="clubTabContent">
            ${tabContent}
        </div>

    `;

};


/* ============================================================
   تغییر تب‌های باشگاه
   ============================================================ */

window.selectClubTab = function(tab) {

    if (!['shop', 'purchases', 'coins'].includes(tab)) {
        return;
    }

    currentClubTab = tab;

    renderPage('club');

};


/* ============================================================
   شرایط دریافت امتیاز
   ============================================================ */

window.renderPointsRulesHtml = function() {

    return `
        <div class="dashboard-section"
             style="border-right-color:var(--gold-color);">

            <h3>
                <i class="fas fa-list-check"
                   style="color:var(--gold-color);"></i>
                شرایط دریافت امتیاز
            </h3>

            <div style="display:grid;gap:6px;font-size:.72rem;color:var(--text-secondary);line-height:1.8;">

                <div>📅 ورود روزانه: ۱ امتیاز</div>

                <div>🎂 تولد: ۵ امتیاز</div>

                <div>💰 پرداخت مقرری ماهانه: ۱ امتیاز</div>

                <div>💳 پرداخت قسط ماهانه: ۱ امتیاز</div>

                <div>🏦 افزایش موجودی: ۱ امتیاز</div>

                <div>✅ نداشتن قسط معوقه: ۱ امتیاز</div>

                <div>🏆 مسابقات و فعالیت‌های تعریف‌شده در پنل مدیریت</div>

            </div>

        </div>
    `;

};
