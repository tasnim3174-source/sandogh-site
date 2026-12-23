/* ============================================================
   صندوق اتحاد - منوی اصلی
   نسخه: 3.3 - اصلاح خطای نحوی و پیام‌رسان
   ============================================================ */

// ============================================================
// انتخاب آیتم منو با Lazy Loading
// ============================================================
async function selectMenuItem(tab) {
    if (
        window.LazyLoader &&
        LazyLoader.SECTION_DEPS[tab] &&
        !LazyLoader.isLoaded(tab)
    ) {
        try {
            await LazyLoader.ensureSectionLoaded(tab);
        } catch (err) {
            alert('❌ خطا در بارگذاری: ' + err.message);
            return;
        }
    }

    if (typeof window.renderPage === 'function') {
        await window.renderPage(tab);
    } else if (typeof renderPage === 'function') {
        await renderPage(tab);
    }
}

// ============================================================
// باز کردن سرویس اسکریپتی
// ============================================================

async function openScriptService(tabName) {

    if (
        window.LazyLoader &&
        LazyLoader.SECTION_DEPS[tabName] &&
        !LazyLoader.isLoaded(tabName)
    ) {
        try {
            await LazyLoader.ensureSectionLoaded(tabName);
        } catch (err) {
            alert('❌ خطا در بارگذاری: ' + err.message);
            return;
        }
    }

    switch (tabName) {

               case 'club': {

            const content = document.getElementById('contentArea');

            if (!content) {
                console.error('بخش contentArea پیدا نشد');
                return;
            }

            try {
                if (window.LazyLoader) {
                    LazyLoader.showSectionLoader(
                        'در حال دریافت امتیازات و محصولات فروشگاه...'
                    );
                }

                // دریافت اطلاعات واقعی از اسکریپت
                if (typeof window.loadClubFromAdmin !== 'function') {
                    throw new Error('تابع بارگذاری باشگاه در دسترس نیست');
                }

                await window.loadClubFromAdmin();

                // اطمینان از آماده بودن تابع نمایش
                if (typeof window.renderClubContent !== 'function') {
                    throw new Error('تابع نمایش باشگاه در دسترس نیست');
                }

                // نمایش مستقیم محتوای تازه‌بارگذاری‌شده
                content.style.display = 'block';
                content.style.height = 'auto';
                content.style.minHeight = 'calc(100vh - 100px)';

                const header = document.getElementById('mainHeader');
                if (header) header.style.display = 'none';

                content.innerHTML = window.renderClubContent();

                window.scrollTo({ top: 0, behavior: 'smooth' });

            } catch (err) {
                console.error('خطا در باز کردن باشگاه:', err);

                content.style.display = 'block';
                content.innerHTML =
                    '<div class="info-box">خطا در بارگذاری باشگاه: ' +
                    String(err.message || err) +
                    '</div>';

            } finally {
                if (window.LazyLoader) {
                    LazyLoader.hideSectionLoader();
                }
            }

            break;
        }

            return;

        case 'quizzes':

            if (typeof openQuizzes === 'function') {
                openQuizzes();
            } else {
                alert('⚠️ بخش مسابقات هنوز آماده نیست');
            }

            break;

        case 'dailyReward':

            if (typeof openDailyReward === 'function') {
                openDailyReward();
            } else {
                alert('⚠️ بخش پاداش روزانه هنوز آماده نیست');
            }

            break;

        case 'emailForm':

            if (typeof openEmailForm === 'function') {
                openEmailForm();
            } else {
                alert('⚠️ فرم ایمیل هنوز آماده نیست');
            }

            break;

        case 'messaging':

            console.log('📨 باز کردن پیام‌رسان...');

            var isPWA =
                window.matchMedia('(display-mode: standalone)').matches ||
                window.navigator.standalone === true;

            if (typeof window.openMessagesWindow === 'function') {
                window.openMessagesWindow();
            } else if (!isPWA) {
                window.open('messages.html', '_blank');
            } else {
                alert('❌ پیام‌رسان در دسترس نیست');
            }

            return;

        case 'survey':

            if (typeof openSurvey === 'function') {
                openSurvey();
            } else {
                alert('⚠️ نظرسنجی هنوز آماده نیست');
            }

            break;

        default:

            if (typeof window.renderPage === 'function') {
                await window.renderPage(tabName);
            } else {
                await renderPage(tabName);
            }
    }
}

window.openScriptService = openScriptService;

// ============================================================
// توابع کمکی نمایش وضعیت بارگذاری
// ============================================================
function showSectionLoading(title) {
    var contentArea = document.getElementById('contentArea');

    if (!contentArea) return;

    contentArea.style.display = 'block';
    contentArea.innerHTML = '';

    var wrapper = document.createElement('div');
    wrapper.style.cssText =
        'display:flex;' +
        'flex-direction:column;' +
        'align-items:center;' +
        'justify-content:center;' +
        'height:60vh;' +
        'text-align:center;' +
        'animation:fadeIn 0.3s ease;';

    var spinner = document.createElement('div');
    spinner.style.cssText =
        'width:60px;' +
        'height:60px;' +
        'border:5px solid rgba(245,158,11,0.15);' +
        'border-top-color:#f59e0b;' +
        'border-radius:50%;' +
        'animation:spin 1s linear infinite;' +
        'margin-bottom:20px;' +
        'box-shadow:0 0 20px rgba(245,158,11,0.3);';

    var titleElement = document.createElement('div');
    titleElement.textContent = title || 'لطفاً صبر کنید';
    titleElement.style.cssText =
        'font-size:1.3rem;' +
        'font-weight:900;' +
        'color:#ffc94d;' +
        'margin-bottom:8px;';

    var message = document.createElement('div');
    message.textContent = 'در حال آماده‌سازی بخش...';
    message.style.cssText =
        'font-size:0.85rem;' +
        'color:#9ca3af;';

    wrapper.appendChild(spinner);
    wrapper.appendChild(titleElement);
    wrapper.appendChild(message);

    contentArea.appendChild(wrapper);

    if (!document.getElementById('section-loading-style')) {
        var style = document.createElement('style');
        style.id = 'section-loading-style';
        style.textContent =
            '@keyframes spin {' +
            '0% { transform: rotate(0deg); }' +
            '100% { transform: rotate(360deg); }' +
            '}' +
            '@keyframes fadeIn {' +
            'from { opacity: 0; }' +
            'to { opacity: 1; }' +
            '}';

        document.head.appendChild(style);
    }
}

function showSectionNotReady(title) {
    var contentArea = document.getElementById('contentArea');

    if (contentArea) {
        contentArea.innerHTML = `
            <div class="info-box" style="text-align:center;padding:40px 20px;animation:fadeIn 0.3s ease;">
                <i class="fas fa-tools" style="font-size:3rem;color:#f59e0b;margin-bottom:20px;display:inline-block;animation:pulse 2s infinite;"></i>
                <h3 style="color:var(--text-primary);margin-bottom:10px;font-size:1.2rem;">${title}</h3>
                <p style="color:var(--text-secondary);line-height:1.8;font-size:0.9rem;">
                    این بخش در حال تکمیل است و به‌زودی با امکانات کامل در اختیار شما قرار می‌گیرد.
                    از صبر و شکیبایی شما سپاسگزاریم.
                </p>
                <button onclick="renderPage('menu')" style="margin-top:24px;padding:12px 24px;border-radius:12px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#1a1a2e;font-weight:900;border:none;cursor:pointer;font-family:inherit;font-size:0.9rem;box-shadow:0 4px 15px rgba(245,158,11,0.4);">
                    <i class="fas fa-arrow-right"></i> بازگشت به منو
                </button>
            </div>
            <style>
                @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
                @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            </style>
        `;
    }
}

// ============================================================
// بارگذاری بخش با محدودیت زمانی
// ============================================================
async function tryLoadSection(sectionKey, timeoutMs) {

    var timeoutPromise = new Promise(function(resolve) {
        setTimeout(function() {
            resolve({ success: false, timeout: true });
        }, timeoutMs);
    });

    var loadPromise = new Promise(async function(resolve) {
        try {
            if (window.LazyLoader && !LazyLoader.isLoaded(sectionKey)) {
                await LazyLoader.ensureSectionLoaded(sectionKey);
            }

            resolve({ success: true, timeout: false });

        } catch (err) {
            resolve({ success: false, error: err });
        }
    });

    return Promise.race([loadPromise, timeoutPromise]);
}

// ============================================================
// بخش رشد خردسالان
// ============================================================
async function openToddlerGames() {

    showSectionLoading('🧸 رشد خردسالان');

    var result = await tryLoadSection('toddler', 2500);

    if (result.success) {
        if (typeof openToddlerGamesHandler === 'function') {
            openToddlerGamesHandler();
        } else if (typeof renderToddlerPage === 'function') {
            renderToddlerPage(document.getElementById('contentArea'));
        } else {
            showSectionNotReady('🧸 بخش رشد خردسالان');
        }
    } else {
        console.warn('⚠️ لود بخش toddler ناموفق بود:', result);
        showSectionNotReady('🧸 بخش رشد خردسالان');
    }
}

// ============================================================
// بخش بانوان
// ============================================================
async function openLadySection() {

    showSectionLoading('🌸 بخش بانوان');

    var result = await tryLoadSection('ladySection', 2500);

    if (result.success) {
        if (typeof openLadySectionHandler === 'function') {
            openLadySectionHandler();
        } else if (typeof renderLadySection === 'function') {
            renderLadySection(document.getElementById('contentArea'));
        } else {
            showSectionNotReady('🌸 بخش بانوان');
        }
    } else {
        console.warn('⚠️ لود بخش ladySection ناموفق بود:', result);
        showSectionNotReady('🌸 بخش بانوان');
    }
}

// ============================================================
// قلک نوجوانان
// ============================================================
async function openTeenPiggy() {

    showSectionLoading('🐷 قلک نوجوانان');

    var result = await tryLoadSection('teenPiggy', 2500);

    if (result.success) {
        if (typeof openTeenPiggyHandler === 'function') {
            openTeenPiggyHandler();
        } else if (typeof renderTeenPiggyPage === 'function') {
            renderTeenPiggyPage(document.getElementById('contentArea'));
        } else {
            showSectionNotReady('🐷 بخش قلک نوجوانان');
        }
    } else {
        console.warn('⚠️ لود بخش teenPiggy ناموفق بود:', result);
        showSectionNotReady('🐷 بخش قلک نوجوانان');
    }
}

// ============================================================
// تشخیص دسترسی اعضا
// ============================================================
var __accessCache = {
    memberId: null,
    isCouncil: false,
    isHead: false,
    timestamp: 0,
    CACHE_TTL: 300000
};

function checkAccessRights(member) {

    var result = {
        isCouncil: false,
        isHead: false,
        fromCache: false
    };

    if (!member) return result;

    if (
        __accessCache.memberId === member.id &&
        (Date.now() - __accessCache.timestamp) < __accessCache.CACHE_TTL
    ) {
        result.isCouncil = __accessCache.isCouncil;
        result.isHead = __accessCache.isHead;
        result.fromCache = true;
        return result;
    }

    var ic = member.isCouncil;

    result.isCouncil =
        ic === true || ic === 'true' || ic === 1 || ic === '1';

    var h = String(member.heh2 || '').trim();

    while (h.length > 1 && h.charAt(0) === '0') {
        h = h.substring(1);
    }

    result.isHead =
        h === '1' ||
        h === 'سرپرست' ||
        h === 'بله' ||
        h === 'آری' ||
        h === 'سرپرست خانوار' ||
        h === 'true' ||
        h.indexOf('سرپرست') > -1;

    __accessCache.memberId = member.id;
    __accessCache.isCouncil = result.isCouncil;
    __accessCache.isHead = result.isHead;
    __accessCache.timestamp = Date.now();

    console.log('🎯 تشخیص دسترسی:', {
        memberId: member.id,
        isCouncil: result.isCouncil,
        isHead: result.isHead
    });

    return result;
}

// ============================================================
// رندر صفحه منوی اصلی
// ============================================================
function renderMenuPage(content) {

    if (!members || members.length === 0) {

        console.log('⏳ members خالیه...');

        content.style.display = 'block';

        content.innerHTML = `
            <div style="display:flex;align-items:center;justify-content:center;min-height:70vh;flex-direction:column;gap:20px;padding:20px;">
                <div style="width:64px;height:64px;border:5px solid rgba(102,126,234,0.2);border-top-color:#667eea;border-radius:50%;animation:spinMenu 1s linear infinite;"></div>
                <p style="color:var(--text-secondary,#4a4a6a);font-size:1.05rem;font-weight:700;margin:0;">در حال آماده‌سازی منو...</p>
                <p style="color:var(--text-muted,#8888aa);font-size:0.85rem;margin:0;">لطفاً چند لحظه صبر کنید</p>
                <style>@keyframes spinMenu{to{transform:rotate(360deg)}}</style>
            </div>
        `;

        if (window.__menuRetryInterval) {
            clearInterval(window.__menuRetryInterval);
        }

        window.__menuRetryInterval = setInterval(function() {

            if (members && members.length > 0) {
                clearInterval(window.__menuRetryInterval);
                window.__menuRetryInterval = null;
                console.log('✅ members آماده شد');
                renderMenuPage(content);
            }

        }, 500);

        setTimeout(function() {
            if (window.__menuRetryInterval) {
                clearInterval(window.__menuRetryInterval);
                window.__menuRetryInterval = null;
            }
        }, 15000);

        return;
    }

    var member = members.find(function(m) {
        return String(m.id) === String(currentUser.memberId);
    });

    if (!member && currentUser.accountNumber) {
        member = members.find(function(m) {
            return String(m.accountNumber) === String(currentUser.accountNumber) ||
                String(m.accountNumber) === String(currentUser.username);
        });
    }

    if (!member) {

        console.warn('⚠️ member پیدا نشد');

        content.style.display = 'block';

        content.innerHTML = `
            <div style="text-align:center;padding:40px 20px;">
                <p style="font-size:1.1rem;color:#ef4444;font-weight:700;">⚠️ خطا در پیدا کردن اطلاعات کاربر</p>
                <button onclick="location.reload()" style="margin-top:16px;padding:10px 24px;background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;border:none;border-radius:12px;font-size:0.9rem;font-weight:700;cursor:pointer;">🔄 تلاش مجدد</button>
            </div>
        `;

        return;
    }

    var sd = memberScores[member.id] || {};

    var greeting =
        (typeof getGreeting === 'function') ? getGreeting() : 'خوش آمدید';

    var t =
        (typeof getTodayShamsi === 'function') ?
            getTodayShamsi() :
            { y: 1400, m: 1, d: 1 };

    var isUserBirthday = false;
    var birthDay = 0;

    if (member.birthDateShamsi) {

        var bd = String(member.birthDateShamsi).trim();
        var bMonth = 0;
        var bDay = 0;

        if (bd.indexOf('/') > -1) {

            var bb = bd.split('/');

            if (bb.length === 3) {
                bMonth = +bb[1];
                bDay = +bb[2];
            }

        } else if (bd.length === 8 && !isNaN(+bd)) {

            bMonth = +bd.substring(4, 6);
            bDay = +bd.substring(6, 8);
        }

        if (bMonth > 0 && bDay > 0 && bMonth === t.m) {
            isUserBirthday = true;
            birthDay = bDay;
        }
    }

    var bdayCakeHtml = isUserBirthday ?
        '<span class="bdaycake" title="🎉 تولدتان مبارک!">🎂</span>' :
        '';

    if (isUserBirthday && typeof showBirthdayWish === 'function') {

        var birthdayKey =
            'bday_shown_' + member.id + '_' + t.y + '_' + t.m;

        if (!localStorage.getItem(birthdayKey)) {
            setTimeout(function() {
                showBirthdayWish(member, birthDay, t.m);
            }, 800);

            localStorage.setItem(birthdayKey, '1');
        }
    }

    var access = checkAccessRights(member);

    var isCouncil = access.isCouncil;
    var isHead = access.isHead;

    if (!access.fromCache) {

        if (!isCouncil && typeof hasCouncilOrAdminAccess === 'function') {
            try {
                var r1 = hasCouncilOrAdminAccess();
                if (r1 === true || r1 === 'true' || r1 === 1) {
                    isCouncil = true;
                }
            } catch (e) {}
        }

        if (!isHead && typeof isHeadOfHousehold === 'function') {
            try {
                var r2 = isHeadOfHousehold();
                if (r2 === true || r2 === 'true' || r2 === 1) {
                    isHead = true;
                }
            } catch (e) {}
        }

        __accessCache.isCouncil = isCouncil;
        __accessCache.isHead = isHead;
    }

    console.log('🎯 دسترسی نهایی:', {
        isCouncil: isCouncil,
        isHead: isHead
    });

    // ============================================================
    // آیتم‌های منو
    // ============================================================
    var publicItems = [
        { tab: 'profile', label: 'اطلاعات شخصی شما', icon: 'fa-user-circle', color: '#8b5cf6' },
        { tab: 'dashboard', label: 'صورتحساب', icon: 'fa-chart-line', color: '#667eea' },
        { tab: 'requests', label: 'درخواست‌ها', icon: 'fa-file-signature', color: '#f97316' },
        { tab: 'forms', label: 'فرم‌ها', icon: 'fa-file-alt', color: '#8b5cf6' },
        { tab: 'sms', label: 'سامانه‌های پیامکی', icon: 'fa-sms', color: '#14b8a6' },
        { tab: 'support', label: 'پشتیبانی', icon: 'fa-headset', color: '#84cc16' },
        { tab: 'guide', label: '📚 راهنمای استفاده', icon: 'fa-book', color: '#10b981', external: true }
    ];

    var specialBoxItems = [
        { tab: 'myFund', label: 'صندوق من', icon: 'fa-gem', color: '#06b6d4' },
        { tab: 'utilities', label: 'برنامه‌های کاربردی', icon: 'fa-toolbox', color: '#f97316' }
    ];

    var specialItems = [
        { tab: 'toddlerGrowth', label: '🧒 رشد ویژه خردسالان', icon: 'fa-baby', color: '#38bdf8', handler: 'openToddlerGames()' },
        { tab: 'teenPiggy', label: '🐷 قلک ویژه نوجوانان', icon: 'fa-child', color: '#ec4899', handler: 'openTeenPiggy()' },
        { tab: 'ladySpecial', label: '👩 بانو ویژه بانوان', icon: 'fa-female', color: '#d946ef', handler: 'openLadySection()' }
    ];

    var familyItems = [
        { tab: 'family', label: 'خانواده من', icon: 'fa-users', color: '#10b981' },
        { tab: 'familyInfo', label: 'اطلاعات کلی خانواده', icon: 'fa-users-cog', color: '#10b981' }
    ];

    var councilItems = [
        { tab: 'access', label: 'دسترسی‌ها', icon: 'fa-key', color: '#f59e0b' },
        { tab: 'infoStats', label: 'اطلاعات و آمار', icon: 'fa-chart-pie', color: '#f59e0b' },
        { tab: 'manageCoins', label: 'مدیریت امتیازها', icon: 'fa-coins', color: '#f59e0b' },
        { tab: 'reports', label: 'گزارش‌گیری پیشرفته', icon: 'fa-file-alt', color: '#8b5cf6' },
        { tab: 'adminPanel', label: '🛠️ پنل مدیر سیستم', icon: 'fa-cog', color: '#ffd700', handler: 'openAdminPanel()' }
    ];

    // ============================================================
    // ساخت HTML منو
    // ============================================================
    var gridHtml = '<div class="grid-menu">';

    publicItems.forEach(function(item) {

        var blinkClass =
            item.tab === 'dashboard' ? ' blink-dashboard' : '';

        var onclickAction = item.external ?
            "window.open('guide.html', '_blank')" :
            "selectMenuItem('" + item.tab + "')";

        gridHtml +=
            '<div class="grid-menu-item' + blinkClass +
            '" data-tab="' + item.tab +
            '" onclick="' + onclickAction + '">' +
                '<div class="menu-icon" style="background:linear-gradient(135deg,' +
                    item.color + ',' + item.color + 'dd);">' +
                    '<i class="fas ' + item.icon + '"></i>' +
                '</div>' +
                '<div class="menu-label">' + item.label + '</div>' +
                '<span class="menu-badge">0</span>' +
            '</div>';
    });

    gridHtml +=
        '<div class="script-services-divider">' +
            '<i class="fas fa-cloud"></i> خدمات آنلاین و متصل به اسکریپت ' +
            '<span>☁️ اطلاعات این بخش فقط هنگام ورود به آن بارگذاری می‌شود</span>' +
        '</div>';

    var scriptServices = [
        { tab: 'emailForm', label: 'ثبت نحوه ارسال صورتحساب', icon: 'fa-envelope', color: '#3b82f6' },
        { tab: 'club', label: 'امتیازات و فروشگاه', icon: 'fa-star', color: '#f59e0b' },
        { tab: 'quizzes', label: '🏆 مسابقات', icon: 'fa-trophy', color: '#ffd700' },
        { tab: 'messaging', label: '📨 ارسال پیام', icon: 'fa-paper-plane', color: '#8b5cf6' },
        { tab: 'survey', label: '📊 نظرسنجی', icon: 'fa-poll', color: '#ec4899' }
    ];

    scriptServices.forEach(function(item) {

        gridHtml +=
            '<div class="grid-menu-item script-service-item" data-tab="' +
            item.tab + '" onclick="openScriptService(\'' + item.tab + '\')">' +
                '<div class="menu-icon" style="background:linear-gradient(135deg,' +
                    item.color + ',' + item.color + 'dd);">' +
                    '<i class="fas ' + item.icon + '"></i>' +
                '</div>' +
                '<div class="menu-label">' + item.label + '</div>' +
                '<span class="script-load-dot">☁️</span>' +
            '</div>';
    });

    gridHtml +=
        '<div class="family-divider" style="color:#ef4444;border-top:2px solid #ef4444;border-bottom:2px solid #ef4444;background:#ffffff;">' +
            '<i class="fas fa-crown"></i> بخش ویژه' +
        '</div>';

    specialBoxItems.forEach(function(item) {

        gridHtml +=
            '<div class="grid-menu-item" data-tab="' + item.tab +
            '" onclick="selectMenuItem(\'' + item.tab + '\')">' +
                '<div class="menu-icon" style="background:linear-gradient(135deg,' +
                    item.color + ',' + item.color + 'dd);">' +
                    '<i class="fas ' + item.icon + '"></i>' +
                '</div>' +
                '<div class="menu-label">' + item.label + '</div>' +
            '</div>';
    });

    gridHtml +=
        '<div class="family-divider" style="color:#ec4899;border-top:2px solid #ec4899;border-bottom:2px solid #ec4899;background:#ffffff;">' +
            '<i class="fas fa-gem"></i> ویژه اعضا' +
        '</div>';

    specialItems.forEach(function(item) {

        var badgeHtml =
            '<span style="position:absolute;top:8px;left:8px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;padding:3px 10px;border-radius:10px;font-size:0.5rem;">✅ فعال</span>';

        gridHtml +=
            '<div class="grid-menu-item" data-tab="' + item.tab +
            '" onclick="' + item.handler + '">' +
                '<div class="menu-icon" style="background:linear-gradient(135deg,' +
                    item.color + ',' + item.color + 'dd);">' +
                    '<i class="fas ' + item.icon + '"></i>' +
                '</div>' +
                '<div class="menu-label">' + item.label + '</div>' +
                badgeHtml +
            '</div>';
    });

    gridHtml +=
        '<div class="family-divider" style="background:#ffffff;">' +
            '<i class="fas fa-users"></i> بخش خانواده (فقط سرپرستان)' +
        '</div>';

    familyItems.forEach(function(item) {

        var disabled = isHead ? '' : 'disabled';

        var lock = isHead ? '' :
            '<span class="lock-icon"><i class="fas fa-lock"></i></span>';

        var click = isHead ?
            "selectMenuItem('" + item.tab + "')" :
            "alert('🔒 فقط سرپرستان خانوار دسترسی دارند')";

        gridHtml +=
            '<div class="grid-menu-item family-item ' + disabled +
            '" data-tab="' + item.tab + '" onclick="' + click + '">' +
                '<div class="menu-icon" style="background:linear-gradient(135deg,#10b981,#059669);">' +
                    '<i class="fas ' + item.icon + '"></i>' +
                '</div>' +
                '<div class="menu-label">' + item.label + '</div>' +
                lock +
            '</div>';
    });

    gridHtml +=
        '<div class="council-divider">' +
            '<i class="fas fa-crown"></i> بخش ویژه شورا و مدیر' +
        '</div>';

    councilItems.forEach(function(item) {

        var disabled = isCouncil ? '' : 'disabled';

        var lock = isCouncil ? '' :
            '<span class="lock-icon"><i class="fas fa-lock"></i></span>';

        var click;

        if (isCouncil) {
            click = item.handler ?
                item.handler :
                "selectMenuItem('" + item.tab + "')";
        } else {
            click = "alert('🔒 فقط اعضای شورا و مدیر دسترسی دارند')";
        }

        gridHtml +=
            '<div class="grid-menu-item council-item ' + disabled +
            '" data-tab="' + item.tab + '" onclick="' + click + '">' +
                '<div class="menu-icon" style="background:linear-gradient(135deg,' +
                    item.color + ',' + item.color + 'dd);">' +
                    '<i class="fas ' + item.icon + '"></i>' +
                '</div>' +
                '<div class="menu-label">' + item.label + '</div>' +
                lock +
            '</div>';
    });

    gridHtml += '</div>';

    // ============================================================
    // تزریق HTML منو
    // ============================================================
    content.innerHTML =
        '<div class="hdr" id="mainHeader">' +
            '<div class="greet" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">' +
                '<b>' +
                    ((typeof esc === 'function') ?
                        esc(member.firstName) :
                        member.firstName) +
                    ' عزیز، خوش آمدید 👋' +
                '</b>' +
                '<span style="display:inline-flex;align-items:center;gap:7px;">' +
                    bdayCakeHtml +
                '</span>' +
            '</div>' +
            '<div class="daterow">' +
                '<span>📅 ' + new Date().toLocaleDateString('fa-IR') + '</span>' +
                '<span class="clock" id="liveClock">🕐 --:--:--</span>' +
                '<span>' +
                    ((typeof getPersianDayName === 'function') ?
                        getPersianDayName() : '') +
                '</span>' +
                '<span class="hello">' + greeting + '</span>' +
            '</div>' +
            gridHtml +
        '</div>';

    // ============================================================
    // انتقال هدر به body
    // ============================================================
    setTimeout(function() {

        var hdr = document.getElementById('mainHeader');
        var contentArea = document.getElementById('contentArea');

        if (hdr && contentArea) {

            if (hdr.parentElement === contentArea) {
                document.body.insertBefore(hdr, document.body.firstChild);
            }

            contentArea.innerHTML = '';
            contentArea.style.display = 'none';

            hdr.style.position = 'fixed';
            hdr.style.top = '0';
            hdr.style.left = '0';
            hdr.style.right = '0';
            hdr.style.maxHeight = '70vh';
            hdr.style.overflowY = 'auto';
            hdr.style.padding = '8px 12px';
            hdr.style.zIndex = '99';
            hdr.style.background =
                'linear-gradient(135deg, #1a1a2e, #2a2a4a)';
            hdr.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';

            if (hdr.style.display !== 'none' && hdr.offsetHeight > 0) {
                document.body.style.paddingTop =
                    hdr.offsetHeight + 'px';
            }

            document.body.style.background = 'var(--bg-primary)';
            document.body.style.paddingBottom = '0';
            document.body.style.marginBottom = '0';

            contentArea.style.paddingTop = '0';
            contentArea.style.marginTop = '0';
            contentArea.style.background = 'var(--bg-primary)';
            contentArea.style.minHeight = '0';
        }

    }, 100);

    // ============================================================
    // ساعت زنده
    // ============================================================
    if (window.__menuClockInterval) {
        clearInterval(window.__menuClockInterval);
    }

    window.__menuClockInterval = setInterval(function() {

        var clk = document.getElementById('liveClock');

        if (clk) {
            var now = new Date();

            var hh = String(now.getHours()).padStart(2, '0');
            var mm = String(now.getMinutes()).padStart(2, '0');
            var ss = String(now.getSeconds()).padStart(2, '0');

            clk.textContent = '🕐 ' + hh + ':' + mm + ':' + ss;
        }

    }, 1000);

    if (typeof updateNotifBadge === 'function') {
        updateNotifBadge();
    }

    if (typeof updateFloatingButtons === 'function') {
        updateFloatingButtons();
    }
}

// ============================================================
// توابع در دسترس عمومی
// ============================================================
window.selectMenuItem = selectMenuItem;
window.openScriptService = openScriptService;
window.openToddlerGames = openToddlerGames;
window.openLadySection = openLadySection;
window.openTeenPiggy = openTeenPiggy;
window.renderMenuPage = renderMenuPage;
window.checkAccessRights = checkAccessRights;

// ============================================================
// باز کردن پنل مدیر
// ============================================================

// ============================================================
// باز کردن امن پنل مدیریت شورا
// ============================================================
function openAdminPanel() {

    console.log('🛠️ درخواست ورود امن به پنل شورا...');

    var member = Array.isArray(members)
        ? members.find(function(m) {
            return String(m.id) === String(currentUser.memberId);
        })
        : null;

    var access = member && typeof checkAccessRights === 'function'
        ? checkAccessRights(member)
        : { isCouncil: false };

    if (!member || !access.isCouncil) {
        alert('🔒 فقط اعضای شورا و مدیر دسترسی دارند');
        return;
    }

    var auth = window.__authSession;

    if (
        !auth ||
        !auth.username ||
        !auth.password ||
        !auth.createdAt ||
        Date.now() - auth.createdAt > 10 * 60 * 1000
    ) {
        alert('⏰ نشست ورود برنامه منقضی شده است؛ لطفاً یک‌بار خارج شوید و دوباره وارد شوید.');
        return;
    }

    var endpoint =
        (typeof ADMIN_URL !== 'undefined' && ADMIN_URL)
            ? ADMIN_URL
            : '';

    if (!endpoint) {
        alert('❌ آدرس سرور تعریف نشده است');
        return;
    }

    // بازکردن پنجره در همان لحظه کلیک برای جلوگیری از مسدودشدن popup
    var panelWindow = window.open('about:blank', '_blank');

    if (!panelWindow) {
        alert('❌ مرورگر اجازه بازکردن پنجره جدید را نداد. اجازه Popup را فعال کنید.');
        return;
    }

    panelWindow.document.write(
        '<div style="font-family:sans-serif;text-align:center;margin-top:100px;direction:rtl">' +
        'در حال بررسی دسترسی شورا، لطفاً صبر کنید...' +
        '</div>'
    );

    fetch(endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
            action: 'issueCouncilSession',
            username: auth.username,
            password: auth.password,
            memberId: member.id,
            accountNumber: member.accountNumber || ''
        }),
        cache: 'no-store'
    })
    .then(function(response) {
        if (!response.ok) {
            throw new Error('خطای ارتباط با سرور: ' + response.status);
        }
        return response.json();
    })
    .then(function(data) {

        if (!data || !data.ok || !data.token) {
            panelWindow.close();
            alert(
                '❌ صدور دسترسی شورا ناموفق بود:\n' +
                ((data && data.error) || 'پاسخ نامعتبر از سرور')
            );
            return;
        }

        // پاک‌کردن اطلاعات ورود پس از صدور موفق بلیت
        window.__authSession.password = '';
        window.__authSession = null;

        var panelUrl =
            'admin-final.html?ct=' +
            encodeURIComponent(data.token);

        console.log('✅ بلیت ورود شورا صادر شد');

        panelWindow.location.replace(panelUrl);
    })
    .catch(function(error) {

        console.error('خطای ورود پنل شورا:', error);

        if (panelWindow && !panelWindow.closed) {
            panelWindow.close();
        }

        alert(
            '❌ ورود به پنل مدیریت ناموفق بود:\n' +
            (error.message || 'خطای نامشخص')
        );
    });
}

window.openAdminPanel = openAdminPanel;

