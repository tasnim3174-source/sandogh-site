/* ============================================================
   صندوق اتحاد - سیستم پیام‌رسانی
   نسخه: 3.1
   ============================================================ */

window.__messagingState = window.__messagingState || {
    messages: [],
    replies: [],
    loading: false,
    lastFetch: 0
};
/* ─── ارسال درخواست احراز هویت‌شده به سرور ─── */
async function messagingPost(action, extraParams) {
    var session = window.__authSession;

    if (!session || !session.username || !session.password) {
        throw new Error('نشست ورود معتبر نیست؛ لطفاً دوباره وارد شوید.');
    }

    var params = Object.assign({}, extraParams || {});

    params.action = action;
    params.username = session.username;
    params.password = session.password;

    if (currentUser) {
        params.user = currentUser.memberId ||
                      currentUser.id ||
                      currentUser.username ||
                      session.username;
    }

    var response = await fetch(ADMIN_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify(params),
        cache: 'no-store'
    });

    if (!response.ok) {
        throw new Error('خطای ارتباط با سرور: ' + response.status);
    }

    return await response.json();
}

/* ─── باز کردن منوی پیام‌رسانی ─── */
function openMessagingMenu() {
    renderMessagingUI();
}

/* ─── تشخیص شورا (از چند منبع) ─── */
function checkIsCouncil() {
    var isCouncil = false;
    var isHead = false;

    // ۱. از currentUser
    if (currentUser) {
        if (currentUser.isCouncil === true) isCouncil = true;
        if (currentUser.isHead === true) isHead = true;
        if (currentUser.role === 'council' || currentUser.role === 'admin') isCouncil = true;
    }

    // ۲. از members (منبع اصلی)
    if (typeof members !== 'undefined' && members && currentUser) {
        var myId = currentUser.memberId || currentUser.id;
        var myAcc = currentUser.accountNumber || currentUser.username;

        for (var i = 0; i < members.length; i++) {
            var m = members[i];
            if (String(m.id) === String(myId) || 
                String(m.accountNumber) === String(myAcc)) {
                if (m.isCouncil === true) isCouncil = true;
                if (m.isHead === true) isHead = true;
                break;
            }
        }
    }

    return { isCouncil: isCouncil, isHead: isHead };
}

/* ─── رندر UI اصلی ─── */
function renderMessagingUI() {
    var role = checkIsCouncil();
    var isCouncil = role.isCouncil;

    console.log('🔍 تشخیص شورا:', {
        isCouncil: isCouncil,
        isHead: role.isHead,
        currentUserId: currentUser ? currentUser.memberId : 'none',
        membersCount: typeof members !== 'undefined' ? (members ? members.length : 0) : 'undefined'
    });

    var modal = document.getElementById('messagingModal');
    if (modal) modal.remove();

    modal = document.createElement('div');
    modal.id = 'messagingModal';
    modal.className = 'msg-modal';

    var html = '<div class="msg-container">';

    // هدر
    html += '<div class="msg-header">';
    html += '<div class="msg-title">📨 سیستم پیام‌رسانی</div>';
    html += '<button class="msg-close" onclick="closeMessagingMenu()">✕</button>';
    html += '</div>';

    // تب‌ها
    html += '<div class="msg-tabs">';
    html += '<button class="msg-tab active" id="msgTabSend" onclick="switchMsgTab(\'send\')">📤 ارسال پیام</button>';
    html += '<button class="msg-tab" id="msgTabInbox" onclick="switchMsgTab(\'inbox\')">📬 پاسخ‌ها <span class="msg-badge" id="msgInboxBadge"></span></button>';

    if (isCouncil) {
        html += '<button class="msg-tab" id="msgTabCouncil" onclick="switchMsgTab(\'council\')">👥 پیام‌های اعضا</button>';
    }

    html += '</div>';

    // محتوای تب‌ها
    html += '<div class="msg-body">';

    // تب ارسال
    html += '<div class="msg-panel active" id="msgPanelSend">';
    html += '<div class="msg-field">';
    html += '<label>📝 متن پیام شما:</label>';
    html += '<textarea id="msgText" placeholder="پیام خود را اینجا بنویسید... (حداقل ۵ کاراکتر)" maxlength="1000"></textarea>';
    html += '<div class="msg-counter"><span id="msgCharCount">0</span> / 1000</div>';
    html += '</div>';
    html += '<button class="msg-send-btn" id="msgSendBtn" onclick="sendMessageToCouncilUI()">';
    html += '<span>📤</span> ارسال به شورا';
    html += '</button>';
    html += '<div class="msg-hint">💡 پیام شما پس از ارسال، برای شورای صندوق ارسال می‌شود</div>';
    html += '</div>';

    // تب پاسخ‌ها
    html += '<div class="msg-panel" id="msgPanelInbox">';
    html += '<div id="msgRepliesList" class="msg-list">';
    html += '<div class="msg-empty">در حال بارگذاری...</div>';
    html += '</div>';
    html += '</div>';

    // تب شورا
    if (isCouncil) {
        html += '<div class="msg-panel" id="msgPanelCouncil">';
        html += '<div id="msgCouncilList" class="msg-list">';
        html += '<div class="msg-empty">در حال بارگذاری...</div>';
        html += '</div>';
        html += '</div>';
    }

    html += '</div>'; // msg-body
    html += '</div>'; // msg-container
    modal.innerHTML = html;
    document.body.appendChild(modal);

    // بستن با کلیک بیرون
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeMessagingMenu();
    });

    // شمارنده کاراکتر
    var txt = document.getElementById('msgText');
    if (txt) {
        txt.addEventListener('input', function() {
            document.getElementById('msgCharCount').textContent = txt.value.length;
        });
    }

    // بستن با ESC
    document.addEventListener('keydown', function escHandler(e) {
        if (e.key === 'Escape') {
            closeMessagingMenu();
            document.removeEventListener('keydown', escHandler);
        }
    });

    // لود پاسخ‌ها
    loadMyReplies();
}

/* ─── بستن ─── */
function closeMessagingMenu() {
    var modal = document.getElementById('messagingModal');
    if (modal) modal.remove();
}

/* ─── تغییر تب ─── */
function switchMsgTab(tab) {
    document.querySelectorAll('.msg-tab').forEach(function(t) { t.classList.remove('active'); });
    document.querySelectorAll('.msg-panel').forEach(function(p) { p.classList.remove('active'); });

    if (tab === 'send') {
        var tabEl = document.getElementById('msgTabSend');
        var panelEl = document.getElementById('msgPanelSend');
        if (tabEl) tabEl.classList.add('active');
        if (panelEl) panelEl.classList.add('active');
    } else if (tab === 'inbox') {
        var tabEl2 = document.getElementById('msgTabInbox');
        var panelEl2 = document.getElementById('msgPanelInbox');
        if (tabEl2) tabEl2.classList.add('active');
        if (panelEl2) panelEl2.classList.add('active');
        loadMyReplies();
    } else if (tab === 'council') {
        var tabEl3 = document.getElementById('msgTabCouncil');
        var panelEl3 = document.getElementById('msgPanelCouncil');
        if (tabEl3) tabEl3.classList.add('active');
        if (panelEl3) panelEl3.classList.add('active');
        loadCouncilMessages();
    }
}

/* ─── ارسال پیام ─── */
async function sendMessageToCouncilUI() {
    var txt = document.getElementById('msgText');
    var btn = document.getElementById('msgSendBtn');
    if (!txt || !btn) return;

    var message = txt.value.trim();

    if (message.length < 5) {
        showSimpleToast('⚠️', 'خطا', 'پیام باید حداقل ۵ کاراکتر باشد', '#ef4444');
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<span>⏳</span> در حال ارسال...';

    try {
        var uid = currentUser.memberId ||
                  currentUser.username || '';

        var uname = currentUser.firstName ||
                    currentUser.name || 'کاربر';

        var data = await messagingPost('sendMessageToCouncil', {
            user: uid,
            name: uname,
            message: message
        });

        if (data && data.ok) {
            showSimpleToast('✅', 'ارسال شد',
                data.msg || 'پیام شما با موفقیت ارسال شد', '#10b981');

            txt.value = '';

            var counter = document.getElementById('msgCharCount');
            if (counter) counter.textContent = '0';
        } else {
            showSimpleToast('❌', 'خطا',
                data.error || 'خطا در ارسال پیام', '#ef4444');
        }

    } catch (e) {
        showSimpleToast('❌', 'خطا',
            e.message || 'خطای شبکه', '#ef4444');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>📤</span> ارسال به شورا';
    }
}
/* ─── لود پاسخ‌های من ─── */
/* ─── لود پاسخ‌های من ─── */
async function loadMyReplies() {
    var list = document.getElementById('msgRepliesList');
    if (!list) return;

    list.innerHTML = '<div class="msg-empty">در حال بارگذاری...</div>';

    try {
        var data = await messagingPost('getMyReplies', {});

        if (!data || data.ok === false) {
            throw new Error(data.error || 'خطا در دریافت پاسخ‌ها');
        }

        var replies = data.replies || [];
        window.__messagingState.replies = replies;

        if (replies.length === 0) {
            list.innerHTML = '<div class="msg-empty">📭 هنوز پاسخی دریافت نکرده‌اید</div>';
            return;
        }

        var html = '';

        replies.forEach(function(r) {
            var date = formatMsgDate(r.replyAt);
            var isNew = !r.seen;

            html += '<div class="msg-item' + (isNew ? ' msg-new' : '') + '">';

            if (isNew) {
                html += '<span class="msg-new-dot"></span>';
            }

            html += '<div class="msg-item-date">📅 ' + date + '</div>';
            html += '<div class="msg-item-question"><b>پیام شما:</b><br>' + escapeHtml(r.message) + '</div>';
            html += '<div class="msg-item-answer"><b>✅ پاسخ شورا:</b><br>' + escapeHtml(r.reply) + '</div>';
            html += '</div>';
        });

        list.innerHTML = html;

        // علامت‌گذاری پاسخ‌ها به‌عنوان دیده‌شده
        await messagingPost('markRepliesSeen', {});
        await updateInboxBadge();

    } catch (e) {
        console.error('خطا در دریافت پاسخ‌ها:', e);
        list.innerHTML = '<div class="msg-empty">❌ ' +
            escapeHtml(e.message || 'خطا در بارگذاری پاسخ‌ها') +
            '</div>';
    }
}
/* ─── لود پیام‌های اعضا (فقط شورا) ─── */
/* ─── لود پیام‌های اعضا (فقط شورا) ─── */
async function loadCouncilMessages() {
    var list = document.getElementById('msgCouncilList');
    if (!list) return;

    list.innerHTML = '<div class="msg-empty">در حال بارگذاری...</div>';

    try {
        var data = await messagingPost('getCouncilMessages', {});

        if (!data || data.ok === false) {
            throw new Error(data.error || 'دسترسی به پیام‌های شورا امکان‌پذیر نیست');
        }

        var messages = data.messages || [];

        if (messages.length === 0) {
            list.innerHTML = '<div class="msg-empty">📭 هیچ پیامی دریافت نشده</div>';
            return;
        }

        var html = '';

        messages.forEach(function(m) {
            var date = formatMsgDate(m.timestamp);
            var status = m.status === 'answered'
                ? '✅ پاسخ داده شده'
                : '⏳ در انتظار پاسخ';

            var statusClass = m.status === 'answered'
                ? 'msg-status-done'
                : 'msg-status-pending';

            html += '<div class="msg-council-item">';
            html += '<div class="msg-council-head">';
            html += '<div><b>👤 ' + escapeHtml(m.name || 'ناشناس') + '</b>';
            html += '<span class="msg-council-uid"> (' +
                escapeHtml(m.user || '') + ')</span></div>';
            html += '<div class="msg-council-date">' + date + '</div>';
            html += '</div>';

            html += '<div class="msg-council-text">' +
                escapeHtml(m.message) + '</div>';

            if (m.reply) {
                html += '<div class="msg-council-reply"><b>پاسخ شما:</b> ' +
                    escapeHtml(m.reply) + '</div>';
            }

            html += '<div class="msg-council-footer">';
            html += '<span class="' + statusClass + '">' + status + '</span>';

            if (m.status !== 'answered') {
                html += '<button class="msg-reply-btn" onclick="openReplyBox(\'' +
                    escapeHtml(m.id) + '\')">✍️ پاسخ دادن</button>';
            }

            html += '</div>';

            html += '<div class="msg-reply-box" id="replyBox_' +
                escapeHtml(m.id) + '" style="display:none">';
            html += '<textarea placeholder="پاسخ خود را بنویسید..."></textarea>';
            html += '<button onclick="submitReply(\'' +
                escapeHtml(m.id) + '\')">ارسال پاسخ</button>';
            html += '</div>';

            html += '</div>';
        });

        list.innerHTML = html;

    } catch (e) {
        console.error('خطا در دریافت پیام‌های شورا:', e);
        list.innerHTML = '<div class="msg-empty">❌ ' +
            escapeHtml(e.message || 'خطا در بارگذاری پیام‌ها') +
            '</div>';
    }
}

/* ─── باز کردن باکس پاسخ (شورا) ─── */
function openReplyBox(id) {
    var box = document.getElementById('replyBox_' + id);
    if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

/* ─── ارسال پاسخ (شورا) ─── */
/* ─── ارسال پاسخ (شورا) ─── */
async function submitReply(messageId) {
    var box = document.getElementById('replyBox_' + messageId);
    if (!box) return;

    var txt = box.querySelector('textarea');
    var reply = txt ? txt.value.trim() : '';

    if (reply.length < 3) {
        showSimpleToast('⚠️', 'خطا', 'پاسخ باید حداقل ۳ کاراکتر باشد', '#ef4444');
        return;
    }

    try {
        var data = await messagingPost('replyToMember', {
            messageId: messageId,
            reply: reply,
            replyBy: currentUser.firstName || 'شورا'
        });

        if (data && data.ok) {
            showSimpleToast('✅', 'ارسال شد', 'پاسخ شما ثبت شد', '#10b981');
            await loadCouncilMessages();
        } else {
            showSimpleToast('❌', 'خطا',
                data.error || 'خطا در ارسال پاسخ', '#ef4444');
        }

    } catch (e) {
        showSimpleToast('❌', 'خطا',
            e.message || 'خطای شبکه', '#ef4444');
    }
}
/* ─── آپدیت بج پاسخ‌های خوانده‌نشده ─── */
async function updateInboxBadge() {
    try {
        var data = await messagingPost('getUnreadCount', {});

        if (!data || data.ok === false) {
            throw new Error(data.error || 'خطا در دریافت تعداد پیام‌ها');
        }

        var badge = document.getElementById('msgInboxBadge');

        if (badge && Number(data.count) > 0) {
            badge.textContent = data.count;
            badge.style.display = 'inline-block';
        } else if (badge) {
            badge.style.display = 'none';
        }

    } catch (e) {
        console.error('خطا در بروزرسانی نشان پیام‌ها:', e);
    }
}

/* ─── توابع کمکی ─── */
function formatMsgDate(isoStr) {
    if (!isoStr) return '-';
    try {
        var d = new Date(isoStr);
        return d.toLocaleDateString('fa-IR') + ' - ' + d.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return '-'; }
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"']/g, function(c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    }).replace(/\n/g, '<br>');
}

// چک کردن پاسخ‌های جدید هر ۶۰ ثانیه
setInterval(function() {
    if (currentUser && document.getElementById('messagingModal')) {
        updateInboxBadge();
    }
}, 60000);
