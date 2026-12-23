/* ============================================================
   صندوق اتحاد - انتخاب کاربر از خانواده
   منبع اعضای خانواده: پاسخ smartLogin از data1.xlsx
   ============================================================ */

function renderFamilySelectContent() {
    var accounts = (loginResult && Array.isArray(loginResult.familyAccounts))
        ? loginResult.familyAccounts
        : [];

    if (!accounts.length) {
        return '<div style="text-align:center;padding:30px;color:#fff;">'
            + '❌ اطلاعات اعضای خانواده دریافت نشد'
            + '</div>';
    }

    // مرتب‌سازی: سرپرست خانواده اول
    accounts.sort(function(a, b) {
        return (parseInt(a.heh2, 10) || 99) -
               (parseInt(b.heh2, 10) || 99);
    });

    var mainUser = loginResult.user || {};

    var cardsHtml = accounts.map(function(m, index) {
        var isCurrent =
            String(m.accountNumber || '') ===
            String(mainUser.accountNumber || '');

        var role = typeof getFamilyRole === 'function'
            ? getFamilyRole(m.heh2)
            : null;

        var roleLabel = role ? role.label : 'عضو';
        var roleIcon = role && role.icon ? role.icon : 'fa-user';

        return `
            <div onclick="selectFamilyUser(${index})" style="
                background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(255,255,255,.03));
                border:2px solid ${isCurrent ? '#ffc94d' : 'rgba(255,255,255,.15)'};
                border-radius:16px;
                padding:16px;
                margin-bottom:12px;
                cursor:pointer;
                display:flex;
                align-items:center;
                gap:14px;
                transition:all .3s;
            "
            onmouseover="this.style.transform='translateY(-3px)';this.style.borderColor='#ffc94d';"
            onmouseout="this.style.transform='translateY(0)';this.style.borderColor='${isCurrent ? '#ffc94d' : 'rgba(255,255,255,.15)'}';">

                <div style="
                    width:56px;height:56px;border-radius:50%;
                    background:linear-gradient(135deg,#ffc94d,#d97706);
                    display:flex;align-items:center;justify-content:center;
                    font-size:1.6rem;color:#1a1a2e;flex-shrink:0;
                ">
                    <i class="fas ${roleIcon}"></i>
                </div>

                <div style="flex:1;min-width:0;text-align:right;">
                    <div style="font-size:1.05rem;font-weight:900;color:#fff;margin-bottom:4px;">
                        ${esc(m.firstName || '---')}
                        ${isCurrent
                            ? '<span style="font-size:.7rem;background:#10b981;color:#fff;padding:2px 8px;border-radius:8px;margin-right:6px;">حساب ورود</span>'
                            : ''}
                    </div>
                    <div style="font-size:.8rem;color:#9ca3af;">
                        <i class="fas fa-hashtag"></i>
                        ${esc(m.accountNumber || '---')}
                        <span style="margin:0 6px;">|</span>
                        ${esc(roleLabel)}
                    </div>
                </div>

                <div style="color:#ffc94d;font-size:1.3rem;flex-shrink:0;">
                    <i class="fas fa-arrow-left"></i>
                </div>
            </div>
        `;
    }).join('');

    return `
        <div style="
            position:fixed;top:0;left:0;right:0;bottom:0;
            background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);
            z-index:9999999;overflow-y:auto;
            padding:24px 16px;direction:rtl;
        ">
            <div style="max-width:500px;margin:0 auto;">

                <div style="text-align:center;margin-bottom:24px;">
                    <div style="
                        width:80px;height:80px;border-radius:50%;
                        background:linear-gradient(135deg,#ffc94d,#d97706);
                        display:flex;align-items:center;justify-content:center;
                        margin:0 auto 16px;font-size:2.5rem;color:#1a1a2e;
                        box-shadow:0 8px 30px rgba(255,201,77,.5);
                    ">👨‍👩‍👧‍👦</div>

                    <h2 style="color:#ffc94d;font-size:1.3rem;font-weight:900;margin-bottom:8px;">
                        با کدام کاربر از خانواده‌ات
                    </h2>
                    <h2 style="color:#ffc94d;font-size:1.3rem;font-weight:900;margin-bottom:16px;">
                        می‌خوای وارد برنامه بشی؟
                    </h2>
                    <p style="color:#9ca3af;font-size:.9rem;line-height:1.7;">
                        از بین اعضای خانواده‌ات انتخاب کن
                    </p>
                </div>

                <div style="margin-top:20px;">
                    ${cardsHtml}
                </div>

                <div style="text-align:center;margin-top:24px;">
                    <button onclick="handleLogoutFromNav()" style="
                        background:rgba(239,68,68,.15);
                        color:#ef4444;
                        border:2px solid rgba(239,68,68,.3);
                        padding:12px 24px;border-radius:12px;
                        font-size:.9rem;font-weight:800;
                        cursor:pointer;font-family:inherit;
                    ">
                        <i class="fas fa-sign-out-alt"></i>
                        خروج از حساب
                    </button>
                </div>
            </div>
        </div>
    `;
}

// ============================================================
// انتخاب عضو خانواده
// ============================================================

function selectFamilyUser(index) {
    var accounts = loginResult && Array.isArray(loginResult.familyAccounts)
        ? loginResult.familyAccounts
        : [];

    var selected = accounts[index];

    if (!selected) {
        alert('❌ اطلاعات این کاربر پیدا نشد');
        return;
    }

    var baseUser = loginResult.user || {};

    // ساخت کاربر فعال بر اساس عضو انتخاب‌شده
    currentUser = Object.assign({}, baseUser, selected, {
        id: selected.id || selected.accountNumber,
        memberId: selected.id || selected.accountNumber,
        username: selected.username || baseUser.username,
        accountNumber: selected.accountNumber || '',
        firstName: selected.firstName || '',
        phone: selected.phone || '',
        heh1: selected.heh1 || '',
        isCouncil: !!selected.isCouncil
    });

    console.log('👤 عضو انتخاب‌شده:', currentUser);
// ثبت ورود کاربر انتخاب‌شده در سرور برای پنل شورا
if (typeof logUserLogin === 'function') {
    logUserLogin(
        currentUser.accountNumber || currentUser.memberId,
        currentUser.firstName || currentUser.username
    );
    console.log('✅ درخواست ثبت ورود به سرور ارسال شد');
} else {
    console.error('❌ تابع ثبت ورود کاربران پیدا نشد');
}
    // ذخیره شناسه عضو انتخاب‌شده
    try {
        localStorage.setItem(
            'selectedMemberId',
            String(currentUser.memberId)
        );
    } catch (e) {}

    // بستن صفحه انتخاب
    var screen = document.getElementById('familySelectScreen');
    if (screen) screen.remove();

    // افکت خوش‌آمدگویی
    if (window.Animations &&
        typeof Animations.showWelcomeReveal === 'function') {
        Animations.showWelcomeReveal(
            currentUser.firstName ||
            currentUser.accountNumber ||
            'کاربر'
        );
    }

    // رفتن به منو
    setTimeout(function() {
        showMenuAfterSelect();
    }, 3500);
}

// ============================================================
// رفتن به منو بعد از انتخاب
// ============================================================

function showMenuAfterSelect() {
    var appContainer = document.getElementById('appContainer');

    if (appContainer) {
        appContainer.innerHTML =
            '<div class="app-page"><div id="contentArea"></div></div>';
    }

    if (typeof renderPage === 'function') {
        renderPage('menu');
    }

    var mainNav = document.getElementById('mainBottomNav');
    if (mainNav) mainNav.style.display = 'flex';

    var directNav = document.getElementById('bottomNavDirect');
    if (directNav) directNav.style.display = 'block';

    console.log(
        '✅ ورود به برنامه با حساب:',
        currentUser.accountNumber
    );
}

// ============================================================
// نمایش صفحه انتخاب خانواده
// ============================================================

function showFamilySelectScreen() {
    var old = document.getElementById('familySelectScreen');
    if (old) old.remove();

    var screen = document.createElement('div');
    screen.id = 'familySelectScreen';
    screen.innerHTML = renderFamilySelectContent();

    document.body.appendChild(screen);

    console.log('✅ صفحه انتخاب خانواده نمایش داده شد');
}
