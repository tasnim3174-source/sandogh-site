
/* ============================================================
   صندوق اتحاد - ورود امن از طریق Google Apps Script
   احراز هویت فقط از data1.xlsx
   انتخاب حساب خانواده بدون بارگذاری data.xlsx
   ============================================================ */

// ============================================================
// Remember Me - فقط نام کاربری ذخیره می‌شود
// ============================================================

function saveRememberMe(username) {
    try {
        var remember = document.getElementById('rememberMe');

        // رمزهای ذخیره‌شده از نسخه‌های قبلی حذف شوند
        localStorage.removeItem('sandogh_remember_password');

        if (remember && remember.checked) {
            localStorage.setItem('sandogh_remember_username', username);
            localStorage.setItem('sandogh_remember_checked', 'true');
        } else {
            localStorage.removeItem('sandogh_remember_username');
            localStorage.setItem('sandogh_remember_checked', 'false');
        }
    } catch (e) {}
}

function forceEnglishKeyboard() {
    var u = document.getElementById('loginUsername');
    var pw = document.getElementById('loginPassword');

    [u, pw].forEach(function(el) {
        if (el) {
            el.setAttribute('lang', 'en');
            el.setAttribute('inputmode', 'text');
            el.style.direction = 'ltr';
        }
    });
}

document.addEventListener('DOMContentLoaded', forceEnglishKeyboard);

function loadRememberMe() {
    try {
        var username = localStorage.getItem('sandogh_remember_username') || '';
        var checked = localStorage.getItem('sandogh_remember_checked') === 'true';

        // حذف رمز ذخیره‌شده قبلی
        localStorage.removeItem('sandogh_remember_password');

        var u = document.getElementById('loginUsername');
        var p = document.getElementById('loginPassword');
        var r = document.getElementById('rememberMe');

        if (u && username && checked) u.value = username;
        if (p) p.value = '';
        if (r) r.checked = checked;

        return !!(username && checked);
    } catch (e) {
        return false;
    }
}

// ============================================================
// نمایش و مخفی کردن نوار پایین
// ============================================================

function hideBottomNav() {
    var mainNav = document.getElementById('mainBottomNav');
    if (mainNav) mainNav.style.display = 'none';
}

function showBottomNav() {
    var mainNav = document.getElementById('mainBottomNav');
    if (mainNav) mainNav.style.display = 'flex';
}

// ============================================================
// تبدیل حساب‌های خانواده به ساختار مورد انتظار برنامه
// ============================================================

function prepareFamilyAccounts(accounts, primaryUser) {
    if (!Array.isArray(accounts)) accounts = [];

    var result = accounts.map(function(a, index) {
        var accountNumber = String(a.accountNumber || '').trim();
        var username = String(a.username || accountNumber).trim();
        var memberId = String(a.id || accountNumber || username).trim();

        return {
            id: memberId,
            memberId: memberId,
            username: username,
            accountNumber: accountNumber,
            firstName: a.firstName || '',
            name: a.firstName || '',
            phone: a.phone || '',
            phone1: a.phone || '',
            heh1: a.heh1 || '',
            heh2: a.heh2 || '',
            karbari: username,
            isCouncil: !!a.isCouncil,
            isAdmin: !!a.isAdmin
        };
    });

    // اگر سرور حساب اصلی را در فهرست خانواده برنگرداند،
    // آن را به فهرست اضافه می‌کنیم.
    if (primaryUser) {
        var primaryId = String(
            primaryUser.id ||
            primaryUser.accountNumber ||
            primaryUser.username
        );

        var exists = result.some(function(m) {
            return String(m.id) === primaryId ||
                   String(m.accountNumber) === String(primaryUser.accountNumber);
        });

        if (!exists) {
            result.unshift({
                id: primaryId,
                memberId: primaryId,
                username: primaryUser.username || '',
                accountNumber: primaryUser.accountNumber || '',
                firstName: primaryUser.firstName || '',
                name: primaryUser.firstName || '',
                phone: primaryUser.phone || '',
                phone1: primaryUser.phone || '',
                heh1: primaryUser.heh1 || '',
                heh2: '',
                karbari: primaryUser.username || '',
                isCouncil: !!primaryUser.isCouncil,
                isAdmin: !!primaryUser.isAdmin
            });
        }
    }

    return result;
}

// ============================================================
// تابع ورود اصلی
// ============================================================

async function handleLogin() {

    hideBottomNav();

    var usernameInput = document.getElementById('loginUsername');
    var passwordInput = document.getElementById('loginPassword');

    var username = usernameInput ? usernameInput.value.trim() : '';
    var password = passwordInput ? passwordInput.value : '';

    if (!username || !password) {
        alert('⚠️ لطفاً نام کاربری و رمز عبور را وارد کنید');
        return;
    }

    if (typeof ADMIN_URL === 'undefined' || !ADMIN_URL) {
        alert('❌ آدرس ارتباط با سرور تعریف نشده است');
        return;
    }

    loginDataReady = false;
    loginResult = null;

    window.__bgProcessing = false;
    window.__dataReady = false;

    var loginPage = document.getElementById('loginPage');
    if (loginPage) loginPage.style.display = 'none';

    showLoaderAnimation();

    try {

        console.log('🔐 ارسال درخواست احراز هویت به سرور...');

        // احراز هویت فقط از Apps Script و data1.xlsx
        var response = await fetch(ADMIN_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify({
                action: 'smartLogin',
                username: username,
                password: password
            }),
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('خطای ارتباط با سرور: HTTP ' + response.status);
        }

        var result = await response.json();

        if (!result || result.ok !== true || !result.user) {
            throw new Error(
                result && result.error
                    ? result.error
                    : 'نام کاربری یا رمز عبور اشتباه است'
            );
        }

        var serverUser = result.user;

        // تبدیل حساب‌های برگشتی سرور به ساختار برنامه
        var familyMembers = prepareFamilyAccounts(
            result.familyAccounts,
            serverUser
        );

        if (!familyMembers.length) {
            throw new Error('هیچ حسابی برای ورود پیدا نشد');
        }

        // پیدا کردن حساب اصلی
        var primaryId = String(
            serverUser.id ||
            serverUser.accountNumber ||
            serverUser.username
        );

        var primaryMember = familyMembers.find(function(m) {
            return String(m.id) === primaryId ||
                   String(m.accountNumber) === String(serverUser.accountNumber);
        }) || familyMembers[0];

        var primaryUser = {
            id: primaryMember.id,
            memberId: primaryMember.id,
            username: serverUser.username || username,
            accountNumber: serverUser.accountNumber || primaryMember.accountNumber,
            firstName: serverUser.firstName || primaryMember.firstName || '',
            name: serverUser.firstName || primaryMember.firstName || '',
            phone: serverUser.phone || primaryMember.phone || '',
            heh1: serverUser.heh1 || primaryMember.heh1 || '',
            isCouncil: !!serverUser.isCouncil,
            isAdmin: !!serverUser.isAdmin
        };

        // کاربران خانواده برای تابع selectFamilyUser
        var familyUsers = familyMembers.map(function(m) {
            return {
                id: m.id,
                memberId: m.id,
                username: m.username,
                accountNumber: m.accountNumber,
                firstName: m.firstName,
                name: m.firstName,
                phone: m.phone,
                heh1: m.heh1,
                isCouncil: m.isCouncil,
                isAdmin: m.isAdmin
            };
        });

        // اطلاعات سبک ورود؛ هیچ Excel دیگری دانلود نمی‌شود
        loginResult = {
            success: true,
            requireFamilySelect: true,
            user: primaryUser,
            data: {
                members: familyMembers,
                transactions: [],
                users: familyUsers
            },
            username: username,
            password: ''
        };

        // ذخیره فقط نام کاربری
        saveRememberMe(username);

        console.log('✅ احراز هویت موفق');
        console.log('👨‍👩‍👧‍👦 تعداد حساب‌های خانواده:', familyMembers.length);
// نگهداری موقت اطلاعات احراز هویت فقط در حافظه نشست
window.__authSession = {
    username: username,
    password: password,
    createdAt: Date.now()
};
        // رمز از حافظه ورودی پاک شود
        if (passwordInput) passwordInput.value = '';
        password = '';

    } catch (error) {

        console.error('❌ خطای ورود:', error);

        loginResult = {
            success: false,
            error: error.message || 'خطا در احراز هویت'
        };
    }

    loginDataReady = true;
}

// ============================================================
// راه‌اندازی کلید Enter
// ============================================================

document.addEventListener('DOMContentLoaded', function() {

    var usernameInput = document.getElementById('loginUsername');
    var passwordInput = document.getElementById('loginPassword');

    if (usernameInput && passwordInput) {

        usernameInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();

                if (this.value.trim() && passwordInput.value) {
                    handleLogin();
                } else if (this.value.trim()) {
                    passwordInput.focus();
                }
            }
        });

        passwordInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();

                if (usernameInput.value.trim() && this.value) {
                    handleLogin();
                }
            }
        });
    }

    // فعال‌سازی ذرات جادویی
    if (window.Animations) {
        setTimeout(function() {
            Animations.enableMagicParticles();
            console.log('✨ ذرات جادویی فعال شدند');
        }, 1000);
    }

    hideBottomNav();
});
