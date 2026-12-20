
/* ============================================================
   صندوق اتحاد - ورود و Remember Me
   نسخه: 3.3 - جلوگیری از بارگذاری تکراری اطلاعات اصلی
   حفظ login-users.json + کش + ذرات جادویی
   ============================================================ */

// ============================================================
// آدرس فایل کاربران (سبک - فقط اطلاعات ورود)
// ============================================================
var LOGIN_USERS_URL = 'https://raw.githubusercontent.com/tasnim3174-source/sandogh-site/main/login-users.json';

// ============================================================
// ذخیره و بارگذاری Remember Me
// ============================================================
function saveRememberMe(username, password) {
    try {
        if (document.getElementById('rememberMe') && document.getElementById('rememberMe').checked) {
            localStorage.setItem('sandogh_remember_username', username);
            localStorage.setItem('sandogh_remember_password', password);
            localStorage.setItem('sandogh_remember_checked', 'true');
        } else {
            localStorage.removeItem('sandogh_remember_username');
            localStorage.removeItem('sandogh_remember_password');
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
        const username = localStorage.getItem('sandogh_remember_username') || '';
        const password = localStorage.getItem('sandogh_remember_password') || '';
        const checked = localStorage.getItem('sandogh_remember_checked') === 'true';

        if (username && password && checked) {
            var u = document.getElementById('loginUsername');
            var p = document.getElementById('loginPassword');
            var r = document.getElementById('rememberMe');

            if (u) u.value = username;
            if (p) p.value = password;
            if (r) r.checked = true;

            return true;
        }

        return false;
    } catch (e) {
        return false;
    }
}

// ============================================================
// مخفی کردن نوار پایین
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
// خواندن سبک login-users.json از GitHub
// ============================================================
async function fetchLoginUsers() {
    console.log('📥 خواندن login-users.json از GitHub...');

    var t0 = Date.now();

    var response = await fetch(LOGIN_USERS_URL, {
        cache: 'no-cache'
    });

    if (!response.ok) {
        throw new Error(
            'خطا در خواندن اطلاعات ورود (HTTP ' + response.status + ')'
        );
    }

    var users = await response.json();

    if (!Array.isArray(users)) {
        throw new Error('اطلاعات ورود نامعتبر است');
    }

    console.log(
        '✅ ' + users.length + ' کاربر در ' +
        (Date.now() - t0) + 'ms'
    );

    return users;
}

// ============================================================
// بارگذاری اطلاعات اصلی فقط یک بار
// ============================================================
function startBackgroundDataLoad() {

    // اگر قبلاً بارگذاری شروع شده، همان Promise استفاده شود
    if (window.__mainDataLoadPromise) {
        console.log('♻️ استفاده از بارگذاری قبلی اطلاعات اصلی');
        return window.__mainDataLoadPromise;
    }

    if (typeof loadMainDataWithCache !== 'function') {
        window.__bgProcessing = false;
        window.__dataReady = false;

        return Promise.reject(
            new Error('تابع loadMainDataWithCache پیدا نشد')
        );
    }

    console.log('⏳ شروع بارگذاری اطلاعات اصلی در پس‌زمینه...');

    var t0 = Date.now();

    window.__bgProcessing = true;
    window.__dataReady = false;

    window.__mainDataLoadPromise = loadMainDataWithCache(false)
        .then(function(fullData) {

            if (!fullData || !Array.isArray(fullData.members)) {
                throw new Error('اطلاعات اعضا معتبر نیست');
            }

            // ذخیره اطلاعات کامل برای استفاده در ldrFinish
            window.__fullMembers = fullData.members;
            window.__fullTransactions = Array.isArray(fullData.transactions)
                ? fullData.transactions
                : [];

            window.__fullUsers = Array.isArray(fullData.users)
                ? fullData.users
                : [];

            console.log(
                '✅ بارگذاری اطلاعات اصلی کامل شد در ' +
                (Date.now() - t0) + 'ms'
            );

            window.__dataReady = true;
            window.__bgProcessing = false;

            return fullData;
        })
        .catch(function(err) {

            console.error('❌ خطا در بارگذاری اطلاعات اصلی:', err);

            window.__dataReady = false;
            window.__bgProcessing = false;

            // اجازه تلاش مجدد در صورت خطا
            window.__mainDataLoadPromise = null;

            throw err;
        });

    return window.__mainDataLoadPromise;
}

// ============================================================
// تابع ورود اصلی
// ============================================================
async function handleLogin() {

    hideBottomNav();

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!username || !password) {
        alert('⚠️ لطفاً نام کاربری و رمز عبور را وارد کنید');
        return;
    }

    loginDataReady = false;
    loginResult = null;

    window.__bgProcessing = false;

    document.getElementById('loginPage').style.display = 'none';
    showLoaderAnimation();

    try {

        var user = null;
        var usersList = null;

        // ============================================================
        // مرحله ۱: بررسی کش کاربران
        // ============================================================
        var cachedUsers = loadUsersFromCache();

        if (cachedUsers && cachedUsers.length > 0) {

            user = cachedUsers.find(function(u) {
                return (
                    (u.username === username || u.accountNumber === username) &&
                    u.password === password
                );
            });

            if (user) {
                console.log('⚡ کاربر از cache پیدا شد');
                usersList = cachedUsers;
            }
        }

        // ============================================================
        // مرحله ۲: بررسی login-users.json
        // ============================================================
        if (!user) {

            var loginUsers = await fetchLoginUsers();

            user = loginUsers.find(function(u) {
                return (
                    (u.username === username || u.accountNumber === username) &&
                    u.password === password
                );
            });

            if (user) {
                usersList = loginUsers;
                saveUsersToCache(loginUsers);
            }
        }

        // ============================================================
        // نتیجه ورود
        // ============================================================
        if (user) {

            loginResult = {
                success: true,
                user: user,
                data: {
                    members: [],
                    transactions: [],
                    users: usersList || []
                },
                username: username,
                password: password
            };

            // ذخیره اطلاعات Remember Me
            saveRememberMe(username, password);

            // ========================================================
            // شروع بارگذاری اطلاعات اصلی فقط بعد از ورود موفق
            // ========================================================
            startBackgroundDataLoad().catch(function(err) {
                console.error(
                    'خطا در آماده‌سازی اطلاعات اصلی:',
                    err
                );
            });

            // ========================================================
            // ثبت ورود با تأخیر
            // ========================================================
            setTimeout(function() {
                try {
                    if (typeof logUserLogin === 'function') {
                        logUserLogin(
                            username,
                            user.name || user.firstName || username
                        );
                    }
                } catch (e) {}
            }, 3000);

            // ========================================================
            // پاداش ورود روزانه با تأخیر
            // ========================================================
            setTimeout(function() {
                try {
                    if (typeof awardDailyLogin === 'function') {
                        Promise.resolve(
                            awardDailyLogin(user)
                        ).catch(function() {});
                    }
                } catch (e) {}
            }, 4000);

        } else {

            loginResult = {
                success: false,
                error: 'نام کاربری یا رمز عبور اشتباه است'
            };

        }

    } catch (error) {

        console.error('خطای ورود:', error);

        loginResult = {
            success: false,
            error: 'خطا در اتصال: ' + error.message
        };

    }

    loginDataReady = true;
}

// ============================================================
// راه‌اندازی Enter برای ورود
// ============================================================
document.addEventListener('DOMContentLoaded', function() {

    const usernameInput = document.getElementById('loginUsername');
    const passwordInput = document.getElementById('loginPassword');

    if (usernameInput && passwordInput) {

        usernameInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();

                if (this.value.trim() && passwordInput.value.trim()) {
                    handleLogin();
                } else if (this.value.trim()) {
                    passwordInput.focus();
                }
            }
        });

        passwordInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();

                if (usernameInput.value.trim() && this.value.trim()) {
                    handleLogin();
                }
            }
        });
    }

    // فعال‌سازی ذرات جادویی در صفحه لاگین
    if (window.Animations) {
        setTimeout(function() {
            Animations.enableMagicParticles();
            console.log('✨ ذرات جادویی در صفحه لاگین فعال شدند.');
        }, 1000);
    }

    hideBottomNav();
});
