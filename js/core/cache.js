```javascript
/* ============================================================
   صندوق اتحاد - لایه کش هوشمند
   نسخه: 4.0
   سازگار با API و فایل‌های فعلی برنامه
   ============================================================ */

(function (window) {
    'use strict';

    var originalFetch = window.fetch
        ? window.fetch.bind(window)
        : null;

    if (!originalFetch) return;

    // ----------------------------------------------------------
    // تنظیم زمان اعتبار کش
    // ----------------------------------------------------------

    var CACHE_TTL = {
        isCouncil: 2 * 60 * 1000,
        status: 60 * 1000,
        getShopProducts: 5 * 60 * 1000,
        getPointsHistory: 60 * 1000,
        getAllMembersWithPoints: 60 * 1000,
        readExcel: 60 * 1000
    };

    // ----------------------------------------------------------
    // اطلاعات ذخیره‌شده و درخواست‌های در حال اجرا
    // ----------------------------------------------------------

    var cache = new Map();
    var pending = new Map();

    var MAX_CACHE_ITEMS = 100;

    // ----------------------------------------------------------
    // استخراج action از URL یا درخواست POST
    // ----------------------------------------------------------

    function getAction(url, init) {
        try {
            var parsed = new URL(url, window.location.href);
            var action = parsed.searchParams.get('action');

            if (action) return action;

            if (init && init.body && typeof init.body === 'string') {
                try {
                    var body = JSON.parse(init.body);
                    return body.action || '';
                } catch (e) {}
            }

        } catch (e) {}

        return '';
    }

    // ----------------------------------------------------------
    // تشخیص درخواست‌های مربوط به Google Apps Script
    // ----------------------------------------------------------

    function isGoogleRequest(url) {
        return (
            url.indexOf('script.google.com') !== -1 ||
            url.indexOf('script.googleusercontent.com') !== -1
        );
    }

    // ----------------------------------------------------------
    // ساخت کلید یکتا برای درخواست
    // ----------------------------------------------------------

    function makeKey(url, init) {
        var method = String(
            (init && init.method) || 'GET'
        ).toUpperCase();

        var body = '';

        if (init && typeof init.body === 'string') {
            body = init.body;
        }

        return method + '|' + url + '|' + body;
    }

    // ----------------------------------------------------------
    // پاکسازی کش منقضی‌شده
    // ----------------------------------------------------------

    function cleanup() {
        var now = Date.now();

        cache.forEach(function (item, key) {
            if (item.expiresAt <= now) {
                cache.delete(key);
            }
        });

        while (cache.size > MAX_CACHE_ITEMS) {
            var firstKey = cache.keys().next().value;
            cache.delete(firstKey);
        }
    }

    // ----------------------------------------------------------
    // ذخیره پاسخ
    // ----------------------------------------------------------

    function saveCache(key, data, ttl) {
        cleanup();

        cache.set(key, {
            data: data,
            expiresAt: Date.now() + ttl
        });
    }

    // ----------------------------------------------------------
    // خواندن پاسخ ذخیره‌شده
    // ----------------------------------------------------------

    function readCache(key) {
        var item = cache.get(key);

        if (!item) return null;

        if (item.expiresAt <= Date.now()) {
            cache.delete(key);
            return null;
        }

        return item.data;
    }

    // ----------------------------------------------------------
    // ساخت Response جدید بدون تغییر پاسخ اصلی
    // ----------------------------------------------------------

    function makeResponse(data) {
        return new Response(JSON.stringify(data), {
            status: 200,
            headers: {
                'Content-Type': 'application/json;charset=UTF-8'
            }
        });
    }

    // ----------------------------------------------------------
    // تشخیص پاسخ JSON معتبر
    // ----------------------------------------------------------

    function isValidJson(data) {
        return (
            data !== null &&
            typeof data === 'object' &&
            !Array.isArray(data)
        );
    }

    // ----------------------------------------------------------
    // حذف کش مرتبط با یک عملیات
    // ----------------------------------------------------------

    function invalidateByAction(action) {
        if (!action) return;

        var related = [
            'getPointsHistory',
            'getAllMembersWithPoints',
            'getPoints',
            'getShopProducts',
            'readExcel'
        ];

        if (
            action === 'addPoints' ||
            action === 'updatePoints' ||
            action === 'requestPurchase' ||
            action === 'submitQuizAnswer' ||
            action === 'submitDepositWithdraw'
        ) {
            related.forEach(function (name) {
                invalidateAction(name);
            });
        }
    }

    function invalidateAction(action) {
        var marker = 'action=' + action;

        Array.from(cache.keys()).forEach(function (key) {
            if (key.indexOf(marker) !== -1) {
                cache.delete(key);
            }
        });
    }

    // ----------------------------------------------------------
    // اجرای fetch اصلی
    // ----------------------------------------------------------

    async function executeFetch(input, init, url, action) {
        var requestInit = Object.assign({}, init || {});

        // جلوگیری از کش مرورگر
        requestInit.cache = 'no-store';

        var response = await originalFetch(input, requestInit);

        // خطای واقعی HTTP باید به caller منتقل شود
        if (!response.ok) {
            return response;
        }

        // پاسخ غیر JSON را دست‌کاری نمی‌کنیم
        var contentType = response.headers.get('content-type') || '';

        if (
            contentType.indexOf('application/json') === -1 &&
            contentType.indexOf('text/json') === -1
        ) {
            return response;
        }

        // یک نسخه از پاسخ را برای بررسی می‌خوانیم
        var cloned = response.clone();

        try {
            var data = await cloned.json();

            if (!isValidJson(data)) {
                return response;
            }

            // عملیات تغییردهنده، کش اطلاعات وابسته را پاک می‌کند
            invalidateByAction(action);

            var ttl = CACHE_TTL[action];

            if (ttl && data.ok !== false && data.error == null) {
                return makeResponse(data);
            }

        } catch (e) {
            // پاسخ اصلی بدون تغییر برگردانده می‌شود
        }

        return response;
    }

    // ----------------------------------------------------------
    // تابع اصلی fetch
    // ----------------------------------------------------------

    window.fetch = async function (input, init) {

        var url = typeof input === 'string'
            ? input
            : ((input && input.url) || '');

        var action = getAction(url, init);

        var method = String(
            (init && init.method) ||
            (input && input.method) ||
            'GET'
        ).toUpperCase();

        // درخواست‌های غیر Google بدون دخالت
        if (!isGoogleRequest(url)) {
            return originalFetch(input, init);
        }

        var ttl = CACHE_TTL[action];

        var canCache =
            method === 'GET' &&
            ttl > 0;

        if (!canCache) {
            return executeFetch(input, init, url, action);
        }

        var key = makeKey(url, init);

        // ابتدا کش را بررسی کن
        var cached = readCache(key);

        if (cached !== null) {
            return makeResponse(cached);
        }

        // اگر درخواست مشابه در حال اجراست، همان را استفاده کن
        if (pending.has(key)) {
            var shared = await pending.get(key);
            return makeResponse(shared);
        }

        // درخواست جدید
        var promise = (async function () {
            var response = await executeFetch(
                input,
                init,
                url,
                action
            );

            if (!response.ok) {
                return null;
            }

            var contentType =
                response.headers.get('content-type') || '';

            if (
                contentType.indexOf('application/json') === -1 &&
                contentType.indexOf('text/json') === -1
            ) {
                return null;
            }

            var data = await response.clone().json();

            if (
                !isValidJson(data) ||
                data.ok === false ||
                data.error != null
            ) {
                return null;
            }

            saveCache(key, data, ttl);

            return data;
        })();

        pending.set(key, promise);

        try {
            var result = await promise;

            if (result !== null) {
                return makeResponse(result);
            }

            // اگر قابل کش نبود، پاسخ را دوباره از سرور می‌گیریم
            return originalFetch(input, init);

        } finally {
            pending.delete(key);
        }
    };

    // ----------------------------------------------------------
    // ابزارهای مدیریت کش برای سایر فایل‌ها
    // ----------------------------------------------------------

    window.SandoghCache = Object.freeze({

        clear: function () {
            cache.clear();
            pending.clear();
        },

        clearAction: function (action) {
            invalidateAction(action);
        },

        clearAll: function () {
            cache.clear();
            pending.clear();
        },

        getStats: function () {
            cleanup();

            return {
                cacheItems: cache.size,
                pendingRequests: pending.size
            };
        },

        originalFetch: originalFetch

    });

    console.log('✅ Sandogh Smart Cache v4.0 فعال شد');

})(window);
```
