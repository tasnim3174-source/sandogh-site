// این تابع را در js/pages/menu.js به‌جای openAdminPanel فعلی قرار دهید.
function openAdminPanel() {
    var member = (typeof members !== 'undefined' && Array.isArray(members))
        ? members.find(function(m) { return String(m.id) === String(currentUser.memberId); })
        : null;

    if (!member || member.isCouncil !== true) {
        alert('🔒 فقط اعضای شورا دسترسی دارند');
        return;
    }

    var auth = window.__authSession;
    if (!auth || !auth.username || !auth.password || !auth.createdAt ||
        Date.now() - auth.createdAt > 10 * 60 * 1000) {
        alert('⏰ نشست ورود برنامه منقضی شده است؛ یک‌بار خارج شوید و دوباره وارد شوید.');
        return;
    }

    // پنجره را در همان کلیک کاربر باز می‌کنیم تا مسدودکننده popup مانع نشود.
    var panelWindow = window.open('about:blank', '_blank');
    var endpoint = (typeof ADMIN_URL !== 'undefined' && ADMIN_URL) ? ADMIN_URL : '';
    if (!endpoint) {
        if (panelWindow) panelWindow.close();
        alert('❌ آدرس سرور تعریف نشده است');
        return;
    }

    fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
            action: 'issueCouncilSession',
            username: auth.username,
            password: auth.password,
            memberId: member.id,
            accountNumber: member.accountNumber || ''
        }),
        cache: 'no-store'
    })
    .then(function(r) { return r.json(); })
    .then(function(d) {
        if (!d || !d.ok || !d.token) {
            if (panelWindow) panelWindow.close();
            alert('❌ ' + ((d && d.error) || 'صدور دسترسی شورا ناموفق بود'));
            return;
        }
        // رمز فقط برای همین درخواست استفاده می‌شود و بعد از آن از حافظه پاک می‌شود.
        try { window.__authSession.password = ''; window.__authSession = null; } catch (e) {}
        var panelUrl = 'admin-final.html?ct=' + encodeURIComponent(d.token);
        if (panelWindow) panelWindow.location.href = panelUrl;
        else window.location.href = panelUrl;
    })
    .catch(function(err) {
        if (panelWindow) panelWindow.close();
        alert('❌ خطا در ارتباط با سرور: ' + (err && err.message ? err.message : 'نامشخص'));
    });
}
window.openAdminPanel = openAdminPanel;
