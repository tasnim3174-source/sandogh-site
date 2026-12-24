/* ============================================================
   صندوق اتحاد - فرم‌های آنلاین
   نسخه: 4.0 (شامل فرم واریز/برداشت با اسکرول بهینه)
   ============================================================ */

// ============================================================
// 🆕 تابع escapeHtml (برای جلوگیری از خطای undefined)
// ============================================================
function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/[&<>"']/g, function(c) {
        return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c];
    }).replace(/\n/g, '<br>');
}


function renderFormsContent() {
    return `
        <div class="info-box" style="background:linear-gradient(135deg,rgba(139,92,246,0.1),rgba(124,58,237,0.05));border:1px solid rgba(139,92,246,0.3);">
            <i class="fas fa-file-alt" style="color:#8b5cf6;"></i> 
            فرم‌های آنلاین صندوق اتحاد
        </div>
        
        <div class="dashboard-section" style="border-right-color:#8b5cf6;background:linear-gradient(135deg,rgba(139,92,246,0.05),rgba(124,58,237,0.02));">
            <h3 style="color:#8b5cf6;font-size:1.1rem;margin-bottom:15px;">
                <i class="fas fa-list"></i> لیست فرم‌ها
            </h3>
            <p style="color:var(--text-secondary);font-size:0.85rem;line-height:1.8;margin-bottom:20px;">
                برای تکمیل هر فرم، روی دکمه مربوطه کلیک کنید.
            </p>
            
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;">
                
                <!-- فرم امضای وام -->
                <div onclick="openLoanSignModal()" style="background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.3);border-radius:16px;padding:16px;cursor:pointer;transition:all 0.3s;text-align:center;" onmouseover="this.style.transform='translateY(-3px)';this.style.boxShadow='0 8px 20px rgba(16,185,129,0.2)'" onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='none'">
                    <div style="width:50px;height:50px;border-radius:14px;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:1.5rem;color:#fff;">
                        <i class="fas fa-file-signature"></i>
                    </div>
                    <div style="font-weight:800;color:var(--text-primary);font-size:0.95rem;margin-bottom:4px;">فرم امضای وام</div>
                    <div style="font-size:0.75rem;color:var(--text-secondary);">ثبت و امضای الکترونیکی قرارداد</div>
                </div>

                <!-- درخواست وام -->
                <div onclick="openLoanRequestModal()" style="background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.3);border-radius:16px;padding:16px;cursor:pointer;transition:all 0.3s;text-align:center;" onmouseover="this.style.transform='translateY(-3px)';this.style.boxShadow='0 8px 20px rgba(16,185,129,0.2)'" onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='none'">
                    <div style="width:50px;height:50px;border-radius:14px;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:1.5rem;color:#fff;">
                        <i class="fas fa-hand-holding-usd"></i>
                    </div>
                    <div style="font-weight:800;color:var(--text-primary);font-size:0.95rem;margin-bottom:4px;">درخواست وام</div>
                    <div style="font-size:0.75rem;color:var(--text-secondary);">درخواست دریافت وام جدید</div>
                </div>

                <!-- فرم درخواست افتتاح حساب -->
                <div onclick="openAccountOpeningForm()" style="background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.3);border-radius:16px;padding:16px;cursor:pointer;transition:all 0.3s;text-align:center;" onmouseover="this.style.transform='translateY(-3px)';this.style.boxShadow='0 8px 20px rgba(59,130,246,0.2)'" onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='none'">
                    <div style="width:50px;height:50px;border-radius:14px;background:linear-gradient(135deg,#3b82f6,#2563eb);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:1.5rem;color:#fff;">
                        <i class="fas fa-user-plus"></i>
                    </div>
                    <div style="font-weight:800;color:var(--text-primary);font-size:0.95rem;margin-bottom:4px;">درخواست افتتاح حساب</div>
                    <div style="font-size:0.75rem;color:var(--text-secondary);">ثبت درخواست ایجاد حساب جدید</div>
                </div>

                <!-- فرم واریز / برداشت -->
                <div onclick="openDepositWithdrawForm()" style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.3);border-radius:16px;padding:16px;cursor:pointer;transition:all 0.3s;text-align:center;" onmouseover="this.style.transform='translateY(-3px)';this.style.boxShadow='0 8px 20px rgba(245,158,11,0.2)'" onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='none'">
                    <div style="width:50px;height:50px;border-radius:14px;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:1.5rem;color:#fff;">
                        <i class="fas fa-money-bill-wave"></i>
                    </div>
                    <div style="font-weight:800;color:var(--text-primary);font-size:0.95rem;margin-bottom:4px;">فرم واریز / برداشت</div>
                    <div style="font-size:0.75rem;color:var(--text-secondary);">ثبت درخواست واریز یا برداشت وجه</div>
                </div>

                <!-- درخواست بستن حساب -->
                <div style="background:rgba(239,68,68,0.05);border:1px solid rgba(239,68,68,0.2);border-radius:16px;padding:16px;text-align:center;opacity:0.6;">
                    <div style="width:50px;height:50px;border-radius:14px;background:rgba(239,68,68,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:1.5rem;color:#ef4444;">
                        <i class="fas fa-user-times"></i>
                    </div>
                    <div style="font-weight:800;color:var(--text-primary);font-size:0.95rem;margin-bottom:4px;">درخواست بستن حساب</div>
                    <div style="font-size:0.75rem;color:var(--text-secondary);">به‌زودی</div>
                    <button disabled style="width:100%;margin-top:10px;padding:9px;border:none;border-radius:8px;background:rgba(239,68,68,0.15);color:#ef4444;font-weight:700;cursor:not-allowed;font-family:inherit;">
                        در حال ساخت
                    </button>
                </div>
<!-- پیگیری فرم‌های ارسالی من -->
<div onclick="openMyFormsHistory()" style="background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.3);border-radius:16px;padding:16px;cursor:pointer;text-align:center;">
    <div style="width:50px;height:50px;border-radius:14px;background:linear-gradient(135deg,#8b5cf6,#6d28d9);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:1.5rem;color:#fff;">
        <i class="fas fa-clipboard-list"></i>
    </div>
    <div style="font-weight:800;color:var(--text-primary);font-size:0.95rem;margin-bottom:4px;">پیگیری فرم‌های ارسالی من</div>
    <div style="font-size:0.75rem;color:var(--text-secondary);">مشاهده وضعیت تأیید یا رد درخواست‌ها</div>
</div>
                <!-- جای فرم‌های بعدی -->
                <div style="background:rgba(255,255,255,0.03);border:1px dashed rgba(255,255,255,0.1);border-radius:16px;padding:16px;text-align:center;opacity:0.5;">
                    <div style="width:50px;height:50px;border-radius:14px;background:rgba(255,255,255,0.05);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:1.5rem;color:#9ca3af;">
                        <i class="fas fa-plus"></i>
                    </div>
                    <div style="font-weight:800;color:var(--text-secondary);font-size:0.95rem;margin-bottom:4px;">فرم‌های بعدی</div>
                    <div style="font-size:0.75rem;color:var(--text-muted);">به‌زودی...</div>
                </div>

            </div>
        </div>
    `;
}


// ============================================================
// 🆕 فرم درخواست افتتاح حساب
// ============================================================
function openAccountOpeningForm() {
    alert('📝 فرم درخواست افتتاح حساب به‌زودی اضافه می‌شود.');
}

// ============================================================
// 🆕 فرم واریز / برداشت (با اسکرول بهینه)
// ============================================================
function openDepositWithdrawForm() {
    var old = document.getElementById('depositWithdrawModal');
    if (old) old.remove();

    var member = members.find(m => String(m.id) === String(currentUser.memberId)) || {};
    
    var modalHtml = `
        <div id="depositWithdrawModal" style="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.85);z-index:99999;display:flex;align-items:center;justify-content:center;padding:10px;backdrop-filter:blur(6px);">
            <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border:2px solid rgba(245,158,11,0.5);border-radius:20px;padding:15px;max-width:500px;width:100%;max-height:80vh;overflow-y:auto;-webkit-overflow-scrolling:touch;box-shadow:0 30px 80px rgba(0,0,0,0.7);">
                
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:10px;position:sticky;top:0;background:#1a1a2e;z-index:10;">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#f59e0b,#d97706);display:flex;align-items:center;justify-content:center;font-size:1.2rem;color:#1a1a2e;">
                            <i class="fas fa-money-bill-wave"></i>
                        </div>
                        <div>
                            <div style="font-weight:900;color:#ffc94d;font-size:1rem;">فرم واریز / برداشت</div>
                            <div style="font-size:0.65rem;color:#9ca3af;">ثبت تراکنش جدید</div>
                        </div>
                    </div>
                    <button onclick="closeDepositWithdrawModal()" style="width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.1);border:none;color:#fff;cursor:pointer;font-size:0.9rem;font-family:tahoma;">✕</button>
                </div>
                
                <!-- نوع تراکنش -->
                <div style="margin-bottom:8px;">
                    <label style="display:block;color:#d1d5db;font-size:0.75rem;margin-bottom:4px;font-weight:700;">نوع تراکنش:</label>
                    <div style="display:flex;gap:6px;">
                        <button type="button" id="btnTypeDeposit" onclick="setTxType('deposit')" style="flex:1;padding:8px;border-radius:8px;border:2px solid #10b981;background:rgba(16,185,129,0.15);color:#10b981;font-weight:900;cursor:pointer;font-family:inherit;font-size:0.8rem;">
                            <i class="fas fa-arrow-down"></i> واریز
                        </button>
                        <button type="button" id="btnTypeWithdraw" onclick="setTxType('withdraw')" style="flex:1;padding:8px;border-radius:8px;border:2px solid rgba(255,255,255,0.2);background:transparent;color:#9ca3af;font-weight:900;cursor:pointer;font-family:inherit;font-size:0.8rem;">
                            <i class="fas fa-arrow-up"></i> برداشت
                        </button>
                    </div>
                    <input type="hidden" id="txType" value="deposit">
                </div>
                
                <!-- تاریخ -->
                <div style="margin-bottom:8px;">
                    <label style="display:block;color:#d1d5db;font-size:0.75rem;margin-bottom:4px;font-weight:700;">تاریخ واریز / برداشت:</label>
                    <input type="text" id="txDate" value="${new Date().toLocaleDateString('fa-IR')}" placeholder="مثلاً 1405/08/24" style="width:100%;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);color:#fff;font-family:inherit;font-size:0.85rem;text-align:center;">
                </div>
                
                <!-- مبلغ -->
                <div style="margin-bottom:8px;">
                    <label style="display:block;color:#d1d5db;font-size:0.75rem;margin-bottom:4px;font-weight:700;">مبلغ واریز / برداشت (ریال):</label>
                    <input type="number" id="txAmount" placeholder="مثلاً 5000000" style="width:100%;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);color:#fff;font-family:inherit;font-size:0.85rem;text-align:center;">
                </div>
                
                <!-- روش واریز -->
                <div style="margin-bottom:8px;">
                    <label style="display:block;color:#d1d5db;font-size:0.75rem;margin-bottom:4px;font-weight:700;">روش تراکنش:</label>
                    <select id="txMethod" style="width:100%;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:#16213e;color:#fff;font-family:inherit;font-size:0.85rem;">
                        <option value="پایا">پایا</option>
                        <option value="ساتنا">ساتنا</option>
                        <option value="کارت به کارت">کارت به کارت</option>
                        <option value="انتقال">انتقال</option>
                        <option value="پل">پل</option>
                        <option value="نقدی">نقدی</option>
                        <option value="سایر">سایر</option>
                    </select>
                </div>
                
                <!-- مبلغ مقرری -->
                <div style="margin-bottom:8px;">
                    <label style="display:block;color:#d1d5db;font-size:0.75rem;margin-bottom:4px;font-weight:700;">مبلغ مقرری برای هر فرد (ریال):</label>
                    <input type="number" id="txSalary" placeholder="مثلاً 900000" style="width:100%;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);color:#fff;font-family:inherit;font-size:0.85rem;text-align:center;">
                </div>
                
                <!-- تعداد قسط -->
                <div style="margin-bottom:8px;">
                    <label style="display:block;color:#d1d5db;font-size:0.75rem;margin-bottom:4px;font-weight:700;">تعداد قسط برای هر فرد:</label>
                    <input type="number" id="txInstallments" placeholder="مثلاً 2" style="width:100%;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);color:#fff;font-family:inherit;font-size:0.85rem;text-align:center;">
                </div>
                
                <!-- توضیحات -->
                <div style="margin-bottom:12px;">
                    <label style="display:block;color:#d1d5db;font-size:0.75rem;margin-bottom:4px;font-weight:700;">توضیحات (اختیاری):</label>
                    <textarea id="txDesc" rows="2" placeholder="مثلاً: واریز از طریق کارت به کارت..." style="width:100%;padding:8px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.05);color:#fff;font-family:inherit;font-size:0.85rem;resize:vertical;"></textarea>
                </div>
                
                <!-- دکمه‌ها (Sticky در پایین) -->
                <div style="display:flex;gap:8px;position:sticky;bottom:0;background:#1a1a2e;padding-top:10px;padding-bottom:5px;z-index:10;">
                    <button onclick="submitDepositWithdraw(event)" style="flex:2;padding:12px;border:none;border-radius:10px;background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-weight:900;cursor:pointer;font-family:inherit;font-size:0.85rem;box-shadow:0 4px 15px rgba(16,185,129,0.4);">
                        <i class="fas fa-paper-plane"></i> ثبت و ارسال به شورا
                    </button>
                    <button onclick="closeDepositWithdrawModal()" style="flex:1;padding:12px;border:1px solid rgba(255,255,255,0.2);border-radius:10px;background:rgba(255,255,255,0.05);color:#fff;font-weight:700;cursor:pointer;font-family:inherit;font-size:0.8rem;">
                        ❌ لغو
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function closeDepositWithdrawModal() {
    var modal = document.getElementById('depositWithdrawModal');
    if (modal) modal.remove();
}

function setTxType(type) {
    var input = document.getElementById('txType');
    var btnDeposit = document.getElementById('btnTypeDeposit');
    var btnWithdraw = document.getElementById('btnTypeWithdraw');
    if (!input || !btnDeposit || !btnWithdraw) return;
    
    input.value = type;
    if (type === 'deposit') {
        btnDeposit.style.borderColor = '#10b981';
        btnDeposit.style.background = 'rgba(16,185,129,0.15)';
        btnDeposit.style.color = '#10b981';
        btnWithdraw.style.borderColor = 'rgba(255,255,255,0.2)';
        btnWithdraw.style.background = 'transparent';
        btnWithdraw.style.color = '#9ca3af';
    } else {
        btnWithdraw.style.borderColor = '#ef4444';
        btnWithdraw.style.background = 'rgba(239,68,68,0.15)';
        btnWithdraw.style.color = '#ef4444';
        btnDeposit.style.borderColor = 'rgba(255,255,255,0.2)';
        btnDeposit.style.background = 'transparent';
        btnDeposit.style.color = '#9ca3af';
    }
}



async function submitDepositWithdraw(e) {
    var btn = e.currentTarget || e.target;
    var originalText = btn.innerHTML;

    var type = document.getElementById('txType').value;
    var date = document.getElementById('txDate').value.trim();
    var amount = document.getElementById('txAmount').value.trim();
    var method = document.getElementById('txMethod').value;
    var salary = document.getElementById('txSalary').value.trim();
    var installments = document.getElementById('txInstallments').value.trim();
    var desc = document.getElementById('txDesc').value.trim();

    var amountNumber = Number(amount.replace(/[,\s]/g, ''));

    if (!date || !amount || !Number.isFinite(amountNumber) ||
        amountNumber <= 0 || amountNumber > 1000000000000) {
        alert('⚠️ لطفاً تاریخ و مبلغ معتبر وارد کنید.');
        return;
    }

    if (type !== 'deposit' && type !== 'withdraw') {
        alert('⚠️ نوع درخواست معتبر نیست.');
        return;
    }

    var member = members.find(
        m => String(m.id) === String(currentUser.memberId)
    ) || {};

    var accountNumber = String(
        member.accountNumber || currentUser.accountNumber || ''
    ).trim();

    var userId = String(
        member.id || accountNumber || currentUser.username || ''
    ).trim();

    if (!userId || !accountNumber) {
        alert('❌ اطلاعات شناسه کاربر یا شماره حساب کامل نیست.');
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '⏳ در حال ارسال...';

    try {
        var url = ADMIN_URL + '?action=submitDepositWithdraw'
            + '&user=' + encodeURIComponent(userId)
            + '&name=' + encodeURIComponent(
                member.firstName || currentUser.firstName || ''
            )
            + '&accountNumber=' + encodeURIComponent(accountNumber)
            + '&type=' + encodeURIComponent(type)
            + '&date=' + encodeURIComponent(date)
            + '&amount=' + encodeURIComponent(amountNumber)
            + '&method=' + encodeURIComponent(method)
            + '&salary=' + encodeURIComponent(salary)
            + '&installments=' + encodeURIComponent(installments)
            + '&description=' + encodeURIComponent(desc);

        var res = await fetch(url, {
            method: 'GET',
            cache: 'no-cache'
        });

        if (!res.ok) {
            throw new Error('ارتباط با سرور ناموفق بود.');
        }

        var data = await res.json();

        if (!data || data.ok !== true) {
            throw new Error(
                data && data.error
                    ? data.error
                    : 'ثبت درخواست در سرور انجام نشد.'
            );
        }

        var localKey = 'sandogh_deposit_withdraw_' + userId;
        var localData = [];

        try {
            localData = JSON.parse(
                localStorage.getItem(localKey) || '[]'
            );

            if (!Array.isArray(localData)) localData = [];
        } catch (e) {
            localData = [];
        }

        localData.unshift({
            type: type,
            date: date,
            amount: amountNumber,
            method: method,
            salary: salary,
            installments: installments,
            description: desc,
            timestamp: new Date().toISOString()
        });

        try {
            localStorage.setItem(localKey, JSON.stringify(localData));
        } catch (e) {
            console.warn('ذخیره محلی انجام نشد:', e);
        }

        alert('✅ درخواست شما با موفقیت در سرور ثبت و برای شورا ارسال شد.');
        closeDepositWithdrawModal();

    } catch (err) {
        console.error('submitDepositWithdraw error:', err);

        alert('❌ ثبت درخواست ناموفق بود:\n' + err.message);

    } finally {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}

// ============================================================
// پیگیری فرم‌های ارسالی عضو
// ============================================================

async function openMyFormsHistory() {

    var old = document.getElementById('myFormsHistoryModal');
    if (old) old.remove();

    var modalHtml = `
        <div id="myFormsHistoryModal" style="
            position:fixed;inset:0;background:rgba(0,0,0,0.85);
            z-index:999999;display:flex;align-items:center;
            justify-content:center;padding:12px;">

            <div style="
                background:var(--card-bg,#1a1a2e);
                border:1px solid rgba(139,92,246,0.4);
                border-radius:18px;padding:18px;
                width:100%;max-width:550px;
                max-height:85vh;overflow-y:auto;">

                <div style="display:flex;justify-content:space-between;
                    align-items:center;margin-bottom:18px;">
                    <strong style="font-size:1rem;">
                        <i class="fas fa-clipboard-list" style="color:#a78bfa;"></i>
                        پیگیری فرم‌های ارسالی من
                    </strong>

                    <button onclick="closeMyFormsHistory()"
                        style="border:0;background:rgba(255,255,255,.1);
                        color:var(--text-primary);border-radius:50%;
                        width:32px;height:32px;cursor:pointer;">✕</button>
                </div>

                <div id="myFormsHistoryContent"
                    style="text-align:center;padding:25px;">
                    ⏳ در حال دریافت سوابق از سرور...
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    try {

        var member = members.find(
            m => String(m.id) === String(currentUser.memberId)
        ) || {};

        // شماره حساب مبنای جست‌وجوی سوابق است.
        var lookupId = String(
            member.accountNumber ||
            currentUser.accountNumber ||
            member.id ||
            currentUser.username ||
            ''
        ).trim();

        if (!lookupId) {
            throw new Error('شناسه عضو یا شماره حساب پیدا نشد.');
        }

        var url = ADMIN_URL +
            '?action=getMyFormsHistory&user=' +
            encodeURIComponent(lookupId);

        var response = await fetch(url, {
            method: 'GET',
            cache: 'no-cache'
        });

        if (!response.ok) {
            throw new Error('ارتباط با سرور ناموفق بود.');
        }

        var data = await response.json();

        if (!data || data.ok !== true) {
            throw new Error(data.error || 'دریافت سوابق ناموفق بود.');
        }

        var history = Array.isArray(data.history)
            ? data.history
            : [];

        var content = document.getElementById(
            'myFormsHistoryContent'
        );

        if (!content) return;

        if (history.length === 0) {
            content.innerHTML = `
                <div style="padding:25px;color:var(--text-secondary);">
                    <i class="fas fa-folder-open"
                       style="font-size:2.5rem;color:#a78bfa;"></i>
                    <p>هنوز سابقه‌ای از فرم‌های ارسالی شما ثبت نشده است.</p>
                </div>
            `;
            return;
        }

        var html = `
            <div style="text-align:right;margin-bottom:15px;
                color:var(--text-secondary);font-size:.85rem;">
                تعداد سوابق: ${history.length}
            </div>
        `;

        history.forEach(function(item) {

            var status = String(item.status || 'pending');

            var statusText = 'در انتظار بررسی';
            var statusColor = '#f59e0b';
            var statusIcon = 'fa-clock';

            if (status === 'approved') {
                statusText = 'تأیید شده';
                statusColor = '#10b981';
                statusIcon = 'fa-check-circle';
            } else if (status === 'rejected') {
                statusText = 'رد شده';
                statusColor = '#ef4444';
                statusIcon = 'fa-times-circle';
            } else if (status === 'signed') {
                statusText = 'امضا و ثبت شده';
                statusColor = '#3b82f6';
                statusIcon = 'fa-file-signature';
            }

            var title = escapeHtml(
                item.title || item.typeLabel || 'فرم ارسالی'
            );

            var date = escapeHtml(
                item.date ||
                (item.timestamp
                    ? new Date(item.timestamp).toLocaleDateString('fa-IR')
                    : '')
            );

            var description = escapeHtml(item.description || '');

            var method = escapeHtml(item.method || '');

            html += `
                <div style="
                    border:1px solid rgba(139,92,246,.25);
                    border-radius:14px;padding:14px;
                    margin-bottom:12px;text-align:right;
                    background:rgba(139,92,246,.04);">

                    <div style="font-weight:800;font-size:.95rem;
                        margin-bottom:10px;color:var(--text-primary);">
                        ${title}
                    </div>

                    <div style="display:flex;justify-content:space-between;
                        align-items:center;gap:8px;flex-wrap:wrap;
                        margin-bottom:10px;">

                        <span style="
                            background:${statusColor}20;
                            color:${statusColor};
                            padding:6px 10px;border-radius:20px;
                            font-size:.78rem;font-weight:800;">
                            <i class="fas ${statusIcon}"></i>
                            ${statusText}
                        </span>

                        <span style="font-size:.78rem;
                            color:var(--text-secondary);">
                            <i class="fas fa-calendar"></i>
                            ${date}
                        </span>
                    </div>

                    ${method ? `
                        <div style="font-size:.8rem;margin-bottom:6px;
                            color:var(--text-secondary);">
                            روش تراکنش: ${method}
                        </div>
                    ` : ''}

                    
                    ${description ? `
                        <div style="font-size:.82rem;line-height:1.8;
                            color:var(--text-secondary);margin-bottom:8px;">
                            ${description}
                        </div>
                    ` : ''}

                    ${item.resolutionNote ? `
                        <div style="
                            margin-top:12px;
                            padding:12px;
                            border-radius:10px;
                            background:${status === 'rejected'
                                ? 'rgba(239,68,68,.08)'
                                : 'rgba(16,185,129,.08)'};
                            border:1px solid ${status === 'rejected'
                                ? 'rgba(239,68,68,.25)'
                                : 'rgba(16,185,129,.25)'};
                            text-align:right;">

                            <div style="
                                font-weight:800;
                                font-size:.82rem;
                                margin-bottom:7px;
                                color:${status === 'rejected'
                                    ? '#ef4444'
                                    : '#10b981'};">

                                <i class="fas fa-comment-alt"></i>
                                توضیح شورای بررسی‌کننده
                            </div>

                            <div style="
                                font-size:.83rem;
                                line-height:1.9;
                                color:var(--text-primary);
                                white-space:normal;">
                                ${escapeHtml(item.resolutionNote)}
                            </div>

                            ${item.resolvedAt ? `
                                <div style="
                                    margin-top:8px;
                                    padding-top:7px;
                                    border-top:1px solid rgba(128,128,128,.2);
                                    font-size:.73rem;
                                    color:var(--text-secondary);">
                                    <i class="fas fa-calendar-check"></i>
                                    تاریخ تصمیم شورا:
                                    ${escapeHtml(new Date(item.resolvedAt)
                                        .toLocaleString('fa-IR'))}
                                </div>
                            ` : ''}
                        </div>
                    ` : ''}


                </div>
            `;
        });

        content.innerHTML = html;

    } catch (error) {

        console.error('openMyFormsHistory:', error);

        var content = document.getElementById(
            'myFormsHistoryContent'
        );

        if (content) {
            content.innerHTML = `
                <div style="color:#ef4444;padding:20px;">
                    <i class="fas fa-exclamation-circle"></i>
                    ${escapeHtml(error.message)}
                    <br><br>
                    <button onclick="openMyFormsHistory()"
                        style="padding:9px 18px;border:0;
                        border-radius:8px;background:#8b5cf6;
                        color:white;cursor:pointer;font-family:inherit;">
                        تلاش مجدد
                    </button>
                </div>
            `;
        }
    }
}

function closeMyFormsHistory() {
    var modal = document.getElementById('myFormsHistoryModal');
    if (modal) modal.remove();
}

// ============================================================
// فرم امضای الکترونیکی قرارداد وام
// بازسازی بر اساس فرم قبلی با ثبت واقعی پاسخ سرور
// ============================================================

var loanSignCanvas = null;
var loanSignContext = null;
var loanSignDrawing = false;
var loanSignHasInk = false;

async function openLoanSignModal() {
    var old = document.getElementById('loanSignModal');
    if (old) old.remove();

    if (!currentUser) {
        alert('ابتدا وارد حساب کاربری شوید.');
        return;
    }

    var member = (members || []).find(function(m) {
        return String(m.id) === String(currentUser.memberId);
    }) || {};

    var memberName = member.firstName || currentUser.firstName || 'نامشخص';
    var accountNum = member.accountNumber || currentUser.accountNumber || 'نامشخص';
    var phone = member.phone1 || member.phone || 'نامشخص';

    var modalHtml = `
    <div id="loanSignModal" style="
        position:fixed;inset:0;background:rgba(0,0,0,.85);
        z-index:999999;display:flex;align-items:center;
        justify-content:center;padding:10px;backdrop-filter:blur(6px);">

        <div style="
            background:#1a1a2e;border:2px solid rgba(139,92,246,.5);
            border-radius:20px;padding:15px;max-width:650px;
            width:100%;max-height:90vh;overflow-y:auto;
            -webkit-overflow-scrolling:touch;">

            <div style="display:flex;justify-content:space-between;
                align-items:center;margin-bottom:15px;">
                <strong style="color:#fff;font-size:1.05rem;">
                    ✍️ فرم قرارداد وام
                </strong>
                <button onclick="closeLoanSignModal()"
                    style="border:0;border-radius:50%;width:35px;height:35px;
                    background:rgba(255,255,255,.1);color:white;cursor:pointer;">
                    ✕
                </button>
            </div>

            <div style="
                background:rgba(255,255,255,.05);border-radius:12px;
                padding:15px;font-size:.85rem;line-height:2;
                text-align:justify;color:#d1d5db;margin-bottom:15px;">

                <div style="text-align:center;font-weight:900;
                    color:#f59e0b;margin-bottom:12px;font-size:1rem;">
                    به نام خدا
                </div>

                شورای محترم صندوق اتحاد

                <br><br>

                اینجانب
                <b style="color:#10b981;">${escapeHtml(memberName)}</b>
                با شماره تلفن
                <b style="color:#10b981;">${escapeHtml(phone)}</b>
                و شماره حساب
                <b style="color:#10b981;">${escapeHtml(accountNum)}</b>
                و کد ملی

                <input id="signNationalId" type="text"
                    inputmode="numeric" maxlength="10"
                    placeholder="کد ملی"
                    style="width:115px;padding:6px;border-radius:6px;
                    border:1px solid #8b5cf6;background:#16213e;
                    color:white;text-align:center;">

                مبلغ وام یا قرض

                <input id="signLoanAmount" type="number"
                    min="1" placeholder="مبلغ"
                    style="width:110px;padding:6px;border-radius:6px;
                    border:1px solid #8b5cf6;background:#16213e;
                    color:white;text-align:center;">

                ریال، با بازپرداخت

                <input id="signInstallments" type="number"
                    min="1" placeholder="تعداد"
                    style="width:65px;padding:6px;border-radius:6px;
                    border:1px solid #8b5cf6;background:#16213e;
                    color:white;text-align:center;">

                قسط و هر قسط به مبلغ

                <input id="signInstallmentAmount" type="number"
                    min="0" placeholder="مبلغ قسط"
                    style="width:110px;padding:6px;border-radius:6px;
                    border:1px solid #8b5cf6;background:#16213e;
                    color:white;text-align:center;">

                ریال، در تاریخ

                <input id="signDate" type="text"
                    value="${new Date().toLocaleDateString('fa-IR')}"
                    style="width:115px;padding:6px;border-radius:6px;
                    border:1px solid #8b5cf6;background:#16213e;
                    color:white;text-align:center;">

                از این صندوق دریافت نمودم.

                <br><br>

                و موظف هستم این مبلغ را به طور کامل طی اقساط تعیین شده
                به‌صورت ماهانه پرداخت نمایم.
            </div>

            <div style="font-size:.85rem;color:#d1d5db;
                margin-bottom:8px;font-weight:700;">
                امضای متقاضی:
            </div>

            <div style="background:white;border-radius:12px;
                overflow:hidden;position:relative;margin-bottom:10px;">
                <canvas id="loanSignCanvas"
                    style="width:100%;height:160px;display:block;
                    touch-action:none;cursor:crosshair;"></canvas>

                <div id="loanSignPlaceholder"
                    style="position:absolute;inset:0;display:flex;
                    align-items:center;justify-content:center;
                    color:#aaa;pointer-events:none;">
                    ✍️ اینجا امضا کنید
                </div>
            </div>

            <div style="display:flex;gap:8px;margin-bottom:12px;">
                <button onclick="clearLoanSignature()"
                    style="flex:1;padding:10px;border:0;border-radius:9px;
                    background:rgba(239,68,68,.15);color:#fca5a5;
                    font-weight:700;cursor:pointer;">
                    🗑️ پاک کردن امضا
                </button>
            </div>

            <div style="display:flex;gap:8px;">
                <button id="loanSignSubmitBtn"
                    onclick="submitSignedLoan(event)"
                    style="flex:2;padding:13px;border:0;border-radius:10px;
                    background:linear-gradient(135deg,#10b981,#059669);
                    color:white;font-weight:900;cursor:pointer;">
                    ✅ ثبت و امضا
                </button>

                <button onclick="closeLoanSignModal()"
                    style="flex:1;padding:13px;border:1px solid rgba(255,255,255,.2);
                    border-radius:10px;background:rgba(255,255,255,.05);
                    color:white;cursor:pointer;">
                    لغو
                </button>
            </div>
        </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    setTimeout(initLoanSignatureCanvas, 100);
}

function closeLoanSignModal() {
    var modal = document.getElementById('loanSignModal');
    if (modal) modal.remove();

    loanSignCanvas = null;
    loanSignContext = null;
    loanSignDrawing = false;
    loanSignHasInk = false;
}

function initLoanSignatureCanvas() {
    loanSignCanvas = document.getElementById('loanSignCanvas');
    if (!loanSignCanvas) return;

    var rect = loanSignCanvas.getBoundingClientRect();
    var ratio = window.devicePixelRatio || 1;

    loanSignCanvas.width = Math.round(rect.width * ratio);
    loanSignCanvas.height = Math.round(rect.height * ratio);

    loanSignContext = loanSignCanvas.getContext('2d');
    loanSignContext.scale(ratio, ratio);
    loanSignContext.strokeStyle = '#111';
    loanSignContext.lineWidth = 2.5;
    loanSignContext.lineCap = 'round';
    loanSignContext.lineJoin = 'round';

    function position(e) {
        var r = loanSignCanvas.getBoundingClientRect();
        return {x:e.clientX-r.left, y:e.clientY-r.top};
    }

    loanSignCanvas.addEventListener('pointerdown', function(e) {
        e.preventDefault();
        loanSignDrawing = true;
        loanSignHasInk = true;

        var p = position(e);
        loanSignContext.beginPath();
        loanSignContext.moveTo(p.x,p.y);

        var placeholder = document.getElementById('loanSignPlaceholder');
        if (placeholder) placeholder.style.display = 'none';

        loanSignCanvas.setPointerCapture(e.pointerId);
    });

    loanSignCanvas.addEventListener('pointermove', function(e) {
        if (!loanSignDrawing) return;
        e.preventDefault();

        var p = position(e);
        loanSignContext.lineTo(p.x,p.y);
        loanSignContext.stroke();
    });

    function stop(e) {
        loanSignDrawing = false;
    }

    loanSignCanvas.addEventListener('pointerup', stop);
    loanSignCanvas.addEventListener('pointercancel', stop);
    loanSignCanvas.addEventListener('lostpointercapture', stop);
}

function clearLoanSignature() {
    if (!loanSignCanvas || !loanSignContext) return;

    loanSignContext.clearRect(
        0,0,loanSignCanvas.width,loanSignCanvas.height
    );

    loanSignHasInk = false;

    var placeholder = document.getElementById('loanSignPlaceholder');
    if (placeholder) placeholder.style.display = 'flex';
}

async function submitSignedLoan(e) {
    var btn = e.currentTarget || e.target;

    if (!loanSignCanvas || !loanSignHasInk) {
        alert('لطفاً ابتدا امضای خود را در کادر سفید ثبت کنید.');
        return;
    }

    var nationalId = document.getElementById('signNationalId').value.trim();
    var loanAmount = document.getElementById('signLoanAmount').value.trim();
    var installments = document.getElementById('signInstallments').value.trim();
    var installmentAmount = document.getElementById('signInstallmentAmount').value.trim();
    var signDate = document.getElementById('signDate').value.trim();

    if (!/^\d{10}$/.test(nationalId)) {
        alert('کد ملی باید ۱۰ رقم باشد.');
        return;
    }

    if (!loanAmount || Number(loanAmount) <= 0 ||
        !installments || Number(installments) <= 0 ||
        !signDate) {
        alert('لطفاً مبلغ وام، تعداد اقساط و تاریخ را درست وارد کنید.');
        return;
    }

    var member = (members || []).find(function(m) {
        return String(m.id) === String(currentUser.memberId);
    }) || {};

    var userId = String(
        member.id || member.accountNumber || currentUser.username || ''
    ).trim();

    var accountNumber = String(
        member.accountNumber || currentUser.accountNumber || ''
    ).trim();

    if (!userId || !accountNumber) {
        alert('اطلاعات حساب عضو کامل نیست.');
        return;
    }

    var payload = {
        action: 'saveSignedLoan',
        user: userId,
        name: member.firstName || currentUser.firstName || '',
        accountNumber: accountNumber,
        phone: member.phone1 || member.phone || '',
        nationalId: nationalId,
        loanAmount: loanAmount,
        installments: installments,
        installmentAmount: installmentAmount,
        signDate: signDate,
        signature: loanSignCanvas.toDataURL('image/png')
    };

    var originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '⏳ در حال ثبت قرارداد...';

    try {
        var response = await fetch(ADMIN_URL, {
            method: 'POST',
            headers: {'Content-Type':'text/plain;charset=utf-8'},
            body: JSON.stringify(payload),
            cache: 'no-store'
        });

        var result = await response.json();

        if (!result || result.ok !== true) {
            throw new Error(result && result.error
                ? result.error : 'ثبت قرارداد در سرور ناموفق بود.');
        }

        alert('✅ قرارداد با موفقیت ثبت شد. لطفاً منتظر بررسی و تأیید شورا باشید.');
        closeLoanSignModal();

    } catch (err) {
        console.error('submitSignedLoan:', err);
        alert('❌ ثبت قرارداد انجام نشد:\n' + err.message);
    } finally {
        if (document.getElementById('loanSignSubmitBtn')) {
            btn.disabled = false;
            btn.innerHTML = originalText;
        }
    }
}

// ============================================================
// ✍️ فرم امضای الکترونیکی قرارداد وام
// ============================================================

var sigCanvas = null;
var sigCtx = null;
var sigDrawing = false;
var sigHasDrawn = false;

async function openLoanSignModal() {
    var old = document.getElementById('loanSignModal');
    if (old) old.remove();

    if (!currentUser) {
        alert('ابتدا وارد حساب کاربری شوید.');
        return;
    }

    var member = (members || []).find(
        m => String(m.id) === String(currentUser.memberId)
    ) || {};

    var memberName = member.firstName || currentUser.firstName || 'نامشخص';
    var accountNum = member.accountNumber || currentUser.accountNumber || 'نامشخص';
    var phone = member.phone1 || member.phone || 'نامشخص';

    var modalHtml = `
        <div id="loanSignModal" style="
            position:fixed;inset:0;background:rgba(0,0,0,.85);
            z-index:999999;display:flex;align-items:center;
            justify-content:center;padding:10px;backdrop-filter:blur(6px);">

            <div style="
                background:#1a1a2e;border:2px solid rgba(139,92,246,.5);
                border-radius:20px;padding:15px;max-width:650px;
                width:100%;max-height:90vh;overflow-y:auto;
                box-shadow:0 30px 80px rgba(0,0,0,.7);">

                <div style="display:flex;align-items:center;
                    justify-content:space-between;margin-bottom:16px;">

                    <div style="display:flex;align-items:center;gap:10px;">
                        <div style="width:40px;height:40px;border-radius:10px;
                            background:linear-gradient(135deg,#8b5cf6,#7c3aed);
                            display:flex;align-items:center;justify-content:center;
                            font-size:1.3rem;color:#fff;">✍️</div>

                        <div style="font-weight:900;color:#fff;font-size:1.1rem;">
                            فرم قرارداد وام
                        </div>
                    </div>

                    <button onclick="closeLoanSignModal()"
                        style="width:36px;height:36px;border-radius:50%;
                        background:rgba(255,255,255,.1);border:none;
                        color:#fff;cursor:pointer;font-size:1rem;">✕</button>
                </div>

                <div style="
                    background:rgba(255,255,255,.05);border-radius:12px;
                    padding:16px;font-size:.85rem;line-height:2;
                    text-align:justify;color:#d1d5db;margin-bottom:16px;
                    direction:rtl;">

                    <div style="text-align:center;font-weight:900;
                        color:#f59e0b;margin-bottom:12px;font-size:1rem;">
                        به نام خدا
                    </div>

                    شورای محترم صندوق اتحاد

                    <br><br>

                    اینجانب
                    <b style="color:#10b981;">${escapeHtml(memberName)}</b>
                    با شماره تلفن
                    <b style="color:#10b981;">${escapeHtml(phone)}</b>
                    و شماره حساب
                    <b style="color:#10b981;">${escapeHtml(accountNum)}</b>
                    و کد ملی

                    <input type="text" id="signNationalId"
                        inputmode="numeric" maxlength="10"
                        placeholder="کد ملی"
                        style="width:120px;padding:5px;border-radius:6px;
                        border:1px solid #8b5cf6;background:#16213e;
                        color:#fff;text-align:center;font-family:inherit;">

                    مبلغ وام یا قرض

                    <input type="text" id="signLoanAmount"
                        inputmode="numeric" placeholder="مبلغ"
                        style="width:100px;padding:5px;border-radius:6px;
                        border:1px solid #8b5cf6;background:#16213e;
                        color:#fff;text-align:center;font-family:inherit;">

                    ریال با بازپرداخت

                    <input type="number" id="signInstallments"
                        min="1" placeholder="تعداد"
                        style="width:65px;padding:5px;border-radius:6px;
                        border:1px solid #8b5cf6;background:#16213e;
                        color:#fff;text-align:center;font-family:inherit;">

                    قسط و هر قسط به مبلغ

                    <input type="text" id="signInstallmentAmount"
                        inputmode="numeric" placeholder="مبلغ قسط"
                        style="width:110px;padding:5px;border-radius:6px;
                        border:1px solid #8b5cf6;background:#16213e;
                        color:#fff;text-align:center;font-family:inherit;">

                    ریال در تاریخ

                    <input type="text" id="signDate"
                        value="${new Date().toLocaleDateString('fa-IR')}"
                        placeholder="تاریخ"
                        style="width:110px;padding:5px;border-radius:6px;
                        border:1px solid #8b5cf6;background:#16213e;
                        color:#fff;text-align:center;font-family:inherit;">

                    از این صندوق دریافت نمودم.

                    <br><br>

                    و موظف هستم این مبلغ را به طور کامل طی اقساط تعیین شده
                    به صورت ماهانه پرداخت نمایم...
                </div>

                <div style="background:#fff;border-radius:12px;
                    overflow:hidden;margin-bottom:10px;position:relative;">

                    <canvas id="signatureCanvas"
                        style="width:100%;height:160px;touch-action:none;
                        cursor:crosshair;display:block;"></canvas>

                    <div id="signPlaceholder"
                        style="position:absolute;top:50%;left:50%;
                        transform:translate(-50%,-50%);color:#aaa;
                        font-size:1.1rem;pointer-events:none;
                        font-family:inherit;white-space:nowrap;">
                        ✍️ اینجا امضا کنید
                    </div>
                </div>

                <button type="button" onclick="clearSignature()"
                    style="width:100%;padding:10px;border:none;
                    border-radius:8px;background:rgba(239,68,68,.1);
                    color:#fca5a5;font-weight:700;cursor:pointer;
                    font-family:inherit;margin-bottom:12px;">
                    🗑️ پاک کردن امضا
                </button>

                <div style="display:flex;gap:10px;">

                    <button type="button" id="submitLoanSignBtn"
                        onclick="submitSignedLoan(event)"
                        style="flex:2;padding:14px;border:none;
                        border-radius:12px;
                        background:linear-gradient(135deg,#10b981,#059669);
                        color:#fff;font-weight:900;cursor:pointer;
                        font-family:inherit;font-size:.95rem;">
                        ✅ ثبت و امضا
                    </button>

                    <button type="button" onclick="closeLoanSignModal()"
                        style="flex:1;padding:14px;
                        border:1px solid rgba(255,255,255,.2);
                        border-radius:12px;background:rgba(255,255,255,.05);
                        color:#fff;font-weight:700;cursor:pointer;
                        font-family:inherit;">
                        ❌ لغو
                    </button>
                </div>

                <div style="font-size:.75rem;color:#9ca3af;
                    text-align:center;margin-top:12px;line-height:1.8;">
                    پس از ثبت، قرارداد برای بررسی و تأیید به شورای صندوق ارسال می‌شود.
                </div>

            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    setTimeout(initSignatureCanvas, 100);
}


// ============================================================
// بستن فرم
// ============================================================

function closeLoanSignModal() {
    var modal = document.getElementById('loanSignModal');
    if (modal) modal.remove();

    sigCanvas = null;
    sigCtx = null;
    sigDrawing = false;
    sigHasDrawn = false;
}


// ============================================================
// راه‌اندازی بوم امضا
// ============================================================

function initSignatureCanvas() {
    sigCanvas = document.getElementById('signatureCanvas');

    if (!sigCanvas) return;

    var rect = sigCanvas.getBoundingClientRect();

    sigCanvas.width = Math.max(1, Math.floor(rect.width));
    sigCanvas.height = 160;

    sigCtx = sigCanvas.getContext('2d');

    sigCtx.strokeStyle = '#000';
    sigCtx.lineWidth = 3;
    sigCtx.lineCap = 'round';
    sigCtx.lineJoin = 'round';

    function getPosition(e) {
        var r = sigCanvas.getBoundingClientRect();

        var x = e.clientX - r.left;
        var y = e.clientY - r.top;

        return {
            x: x * sigCanvas.width / r.width,
            y: y * sigCanvas.height / r.height
        };
    }

    sigCanvas.addEventListener('pointerdown', function(e) {
        e.preventDefault();

        sigDrawing = true;
        sigHasDrawn = true;

        var p = getPosition(e);

        sigCtx.beginPath();
        sigCtx.moveTo(p.x, p.y);

        var placeholder = document.getElementById('signPlaceholder');
        if (placeholder) placeholder.style.display = 'none';

        if (sigCanvas.setPointerCapture) {
            sigCanvas.setPointerCapture(e.pointerId);
        }
    });

    sigCanvas.addEventListener('pointermove', function(e) {
        if (!sigDrawing) return;

        e.preventDefault();

        var p = getPosition(e);

        sigCtx.lineTo(p.x, p.y);
        sigCtx.stroke();
    });

    function stopDrawing() {
        sigDrawing = false;
    }

    sigCanvas.addEventListener('pointerup', stopDrawing);
    sigCanvas.addEventListener('pointercancel', stopDrawing);
    sigCanvas.addEventListener('pointerleave', stopDrawing);
}


// ============================================================
// پاک کردن امضا
// ============================================================

function clearSignature() {
    if (!sigCanvas || !sigCtx) return;

    sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);

    sigHasDrawn = false;
    sigDrawing = false;

    var placeholder = document.getElementById('signPlaceholder');

    if (placeholder) {
        placeholder.style.display = 'block';
    }
}


// ============================================================
// ثبت امضای قرارداد
// ============================================================

async function submitSignedLoan(e) {

    var btn = document.getElementById('submitLoanSignBtn');

    if (!btn || btn.disabled) return;

    if (!sigCanvas || !sigHasDrawn) {
        alert('⚠️ لطفاً ابتدا در کادر سفید امضا کنید.');
        return;
    }

    var nationalId = document.getElementById('signNationalId').value.trim();
    var loanAmount = document.getElementById('signLoanAmount').value.trim();
    var installments = document.getElementById('signInstallments').value.trim();
    var installmentAmount = document.getElementById('signInstallmentAmount').value.trim();
    var signDate = document.getElementById('signDate').value.trim();

    if (!/^\d{10}$/.test(nationalId)) {
        alert('⚠️ کد ملی باید ۱۰ رقم باشد.');
        return;
    }

    if (!loanAmount || !/^\d+$/.test(loanAmount.replace(/,/g, ''))) {
        alert('⚠️ مبلغ وام را به‌درستی وارد کنید.');
        return;
    }

    if (!installments || Number(installments) < 1) {
        alert('⚠️ تعداد اقساط را وارد کنید.');
        return;
    }

    if (!installmentAmount) {
        alert('⚠️ مبلغ هر قسط را وارد کنید.');
        return;
    }

    var member = (members || []).find(
        m => String(m.id) === String(currentUser.memberId)
    ) || {};

    var userId = String(
        member.id ||
        member.accountNumber ||
        currentUser.username ||
        ''
    ).trim();

    if (!userId) {
        alert('شناسه کاربری عضو مشخص نیست.');
        return;
    }

    var originalText = btn.innerHTML;

    btn.disabled = true;
    btn.innerHTML = '⏳ در حال ثبت قرارداد...';

    try {

        var imgData = sigCanvas.toDataURL('image/png');

        var params = new URLSearchParams({
            action: 'saveSignedLoan',
            user: userId,
            name: member.firstName || currentUser.firstName || '',
            accountNumber: member.accountNumber || currentUser.accountNumber || '',
            phone: member.phone1 || member.phone || '',
            nationalId: nationalId,
            loanAmount: loanAmount.replace(/,/g, ''),
            installments: installments,
            installmentAmount: installmentAmount.replace(/,/g, ''),
            signDate: signDate,
            signature: imgData
        });

        var response = await fetch(ADMIN_URL + '?' + params.toString(), {
            method: 'GET',
            cache: 'no-cache'
        });

        if (!response.ok) {
            throw new Error('ارتباط با سرور ناموفق بود.');
        }

        var data = await response.json();

        if (!data || data.ok !== true) {
            throw new Error(
                data && data.error
                    ? data.error
                    : 'ثبت قرارداد در سرور انجام نشد.'
            );
        }

        alert(
            '✅ قرارداد با موفقیت ثبت شد.\n\n' +
            'لطفاً منتظر بررسی و تأیید نهایی شورای صندوق باشید.'
        );

        closeLoanSignModal();

    } catch (error) {

        console.error('submitSignedLoan error:', error);

        alert(
            '❌ ثبت قرارداد ناموفق بود:\n' +
            error.message
        );

        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}


// ============================================================
// 🆕 در معرض عموم قرار دادن توابع
// ============================================================

window.openAccountOpeningForm = openAccountOpeningForm;
window.openDepositWithdrawForm = openDepositWithdrawForm;
window.closeDepositWithdrawModal = closeDepositWithdrawModal;
window.setTxType = setTxType;
window.submitDepositWithdraw = submitDepositWithdraw;
window.openMyFormsHistory = openMyFormsHistory;
window.closeMyFormsHistory = closeMyFormsHistory;

// فرم امضای قرارداد وام
window.openLoanSignModal = openLoanSignModal;
window.closeLoanSignModal = closeLoanSignModal;
window.clearSignature = clearSignature;
window.submitSignedLoan = submitSignedLoan;
