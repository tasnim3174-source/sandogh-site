
/* ============================================================
   صندوق اتحاد - مسابقات
   نسخه: 3.0
   اتصال مستقیم به Google Apps Script
   ============================================================ */

function openQuizzes() {
    var old = document.getElementById('quizOverlay');
    if (old) old.remove();

    var overlay = document.createElement('div');
    overlay.id = 'quizOverlay';

    overlay.style.cssText =
        'position:fixed;inset:0;background:rgba(0,0,0,.8);' +
        'display:flex;align-items:center;justify-content:center;' +
        'z-index:99999;padding:15px';

    var modal = document.createElement('div');

    modal.style.cssText =
        'background:linear-gradient(160deg,#1e1e35,#151528);' +
        'border:1px solid rgba(255,215,0,.3);border-radius:22px;' +
        'padding:24px;width:100%;max-width:480px;' +
        'max-height:90vh;overflow-y:auto;text-align:center;' +
        'font-family:tahoma;color:#fff';

    modal.innerHTML =
        '<div style="display:flex;justify-content:space-between;' +
        'align-items:center;margin-bottom:16px">' +
        '<h2 style="color:#ffd700;font-size:1.1rem;margin:0">🏆 مسابقات</h2>' +
        '<button onclick="document.getElementById(\'quizOverlay\').remove()" ' +
        'style="background:none;border:none;color:#ff6b6b;' +
        'font-size:1.3rem;cursor:pointer">✕</button>' +
        '</div>' +
        '<div id="quizContent">' +
        '<div style="color:rgba(255,255,255,.5);padding:20px">' +
        'در حال بارگذاری...</div></div>';

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    loadQuizList();
}


/* ============================================================
   دریافت فهرست مسابقات
   ============================================================ */

function loadQuizList() {

    var content = document.getElementById('quizContent');
    if (!content) return;

    content.innerHTML =
        '<div style="padding:20px;color:#ffd700">⏳ در حال دریافت مسابقات...</div>';

    fetch(ADMIN_URL + '?action=getQuizzes', {
        cache: 'no-cache'
    })
    .then(function(response) {
        if (!response.ok) {
            throw new Error('ارتباط با اسکریپت ناموفق بود');
        }
        return response.json();
    })
    .then(function(data) {

        if (!data || !Array.isArray(data.quizzes)) {
            throw new Error('اطلاعات مسابقات معتبر نیست');
        }

        window.__loadedQuizzes = data.quizzes;

        var quizzes = data.quizzes.filter(function(q) {
            return q.active === true;
        });

        var today = new Date().toISOString().split('T')[0];

        var html = '';

        if (quizzes.length === 0) {

            html =
                '<div style="color:rgba(255,255,255,.5);padding:30px">' +
                '🏆 فعلاً مسابقه‌ای فعال نیست</div>';

        } else {

            quizzes.forEach(function(q) {

                if (!Array.isArray(q.questions) || !q.questions.length) {
                    return;
                }

                var isExpired = q.endDate && q.endDate < today;
                var isNotStarted = q.startDate && q.startDate > today;

                var safeId = encodeURIComponent(q.id);

                var questionCount = q.questions.length;

                var maxScore = q.questions.reduce(function(sum, question) {
                    return sum + (Number(question.points) || 1);
                }, 0);

                var participated = currentUser &&
                    localStorage.getItem(
                        'quiz_done_' + q.id + '_' + currentUser.memberId
                    );

                if (isExpired) {

                    html +=
                        '<div style="background:rgba(255,255,255,.03);' +
                        'border-radius:14px;padding:16px;margin-bottom:10px;opacity:.5">' +
                        '<b style="color:#ffd700">' + escapeQuizText(q.title) + '</b><br>' +
                        '<small style="color:#ff6b6b">⏰ پایان یافته</small></div>';

                } else if (isNotStarted) {

                    html +=
                        '<div style="background:rgba(255,255,255,.03);' +
                        'border-radius:14px;padding:16px;margin-bottom:10px;opacity:.5">' +
                        '<b style="color:#ffd700">' + escapeQuizText(q.title) + '</b><br>' +
                        '<small style="color:#f59e0b">⏳ شروع از ' +
                        escapeQuizText(q.startDate) + '</small></div>';

                } else if (participated) {

                    html +=
                        '<div style="background:rgba(255,255,255,.03);' +
                        'border-radius:14px;padding:16px;margin-bottom:10px;opacity:.6">' +
                        '<b style="color:#ffd700">' + escapeQuizText(q.title) + '</b><br>' +
                        '<small style="color:#22c55e">✅ قبلاً شرکت کرده‌اید</small></div>';

                } else {

                    html +=
                        '<div onclick="startQuiz(decodeURIComponent(\'' + safeId + '\'))" ' +
                        'style="background:rgba(255,255,255,.06);' +
                        'border:1px solid rgba(255,215,0,.2);' +
                        'border-radius:14px;padding:16px;margin-bottom:10px;cursor:pointer">' +
                        '<b style="color:#ffd700">' + escapeQuizText(q.title) + '</b><br>' +
                        '<small style="color:rgba(255,255,255,.6)">' +
                        questionCount + ' سوال | ⭐ حداکثر ' + maxScore + ' امتیاز</small><br>' +
                        '<small style="color:#22c55e">✅ فعال - کلیک کن برای شرکت</small></div>';
                }
            });

            if (!html) {
                html =
                    '<div style="color:rgba(255,255,255,.5);padding:30px">' +
                    '🏆 مسابقه قابل شرکت وجود ندارد</div>';
            }
        }

        content = document.getElementById('quizContent');
        if (content) content.innerHTML = html;

    })
    .catch(function(error) {

        console.error('خطا در دریافت مسابقات:', error);

        var el = document.getElementById('quizContent');

        if (el) {
            el.innerHTML =
                '<div style="color:#ff6b6b;padding:20px">' +
                '❌ خطا در دریافت مسابقات<br>' +
                '<button onclick="loadQuizList()" style="margin-top:15px;' +
                'padding:10px 20px;border:0;border-radius:10px;' +
                'background:#ffd700;cursor:pointer">تلاش مجدد</button></div>';
        }
    });
}


/* ============================================================
   جلوگیری از نمایش کدهای HTML در متن مسابقه
   ============================================================ */

function escapeQuizText(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}


/* ============================================================
   شروع مسابقه
   ============================================================ */

function startQuiz(quizId) {

    if (!currentUser || !currentUser.memberId) {
        alert('⚠️ ابتدا وارد حساب خود شوید');
        return;
    }

    var quiz = null;

    var quizzes = window.__loadedQuizzes || [];

    for (var i = 0; i < quizzes.length; i++) {
        if (String(quizzes[i].id) === String(quizId)) {
            quiz = quizzes[i];
            break;
        }
    }

    if (!quiz) {
        alert('❌ مسابقه پیدا نشد');
        return;
    }

    var participated = localStorage.getItem(
        'quiz_done_' + quizId + '_' + currentUser.memberId
    );

    if (participated) {
        alert('⚠️ شما قبلاً در این مسابقه شرکت کرده‌اید');
        loadQuizList();
        return;
    }

    if (!Array.isArray(quiz.questions) || !quiz.questions.length) {
        alert('❌ سوالات مسابقه معتبر نیستند');
        return;
    }

    window.currentQuiz = quiz;
    window.currentQuestionIdx = 0;
    window.userAnswers = [];
    window.quizSubmitting = false;

    showQuestion();
}


/* ============================================================
   نمایش سوال
   ============================================================ */

function showQuestion() {

    var quiz = window.currentQuiz;
    var idx = window.currentQuestionIdx;

    if (!quiz || !quiz.questions || !quiz.questions[idx]) {
        alert('❌ اطلاعات سوال معتبر نیست');
        return;
    }

    var q = quiz.questions[idx];
    var total = quiz.questions.length;

    var progress = (idx / total) * 100;

    var html =
        '<div style="height:6px;background:rgba(255,255,255,.1);' +
        'border-radius:99px;margin-bottom:18px;overflow:hidden">' +
        '<div style="height:100%;width:' + progress +
        '%;background:linear-gradient(90deg,#ffd700,#ff9d00);' +
        'border-radius:99px;transition:width .3s"></div></div>';

    html +=
        '<div style="color:rgba(255,255,255,.5);font-size:.8rem;margin-bottom:8px">' +
        'سوال ' + (idx + 1) + ' از ' + total + '</div>';

    html +=
        '<div style="font-size:1rem;font-weight:700;margin-bottom:18px;' +
        'line-height:1.8;color:#fff">' +
        escapeQuizText(q.text) + '</div>';

    var optLabels = ['الف', 'ب', 'ج', 'د'];

    if (!Array.isArray(q.options)) {
        alert('❌ گزینه‌های سوال معتبر نیستند');
        return;
    }

    q.options.forEach(function(opt, oi) {

        if (opt && String(opt).trim()) {

            html +=
                '<button onclick="selectAnswer(' + oi + ')" ' +
                'style="display:block;width:100%;padding:14px;margin-bottom:10px;' +
                'background:rgba(255,255,255,.06);' +
                'border:2px solid rgba(255,255,255,.1);' +
                'border-radius:12px;color:#fff;cursor:pointer;' +
                'text-align:right;font-size:.9rem;font-family:tahoma">' +
                '<b style="color:#ffd700;margin-left:8px">' +
                optLabels[oi] + ')</b> ' +
                escapeQuizText(opt) + '</button>';
        }
    });

    var content = document.getElementById('quizContent');

    if (content) {
        content.innerHTML = html;
    }
}


/* ============================================================
   ثبت پاسخ هر سوال
   ============================================================ */

function selectAnswer(optIdx) {

    if (window.quizSubmitting) return;

    var quiz = window.currentQuiz;
    var idx = window.currentQuestionIdx;

    if (!quiz || !quiz.questions[idx]) return;

    var q = quiz.questions[idx];

    if (!Number.isInteger(optIdx) ||
        !q.options ||
        !q.options[optIdx] ||
        !String(q.options[optIdx]).trim()) {
        return;
    }

    window.userAnswers.push(optIdx);

    window.currentQuestionIdx++;

    if (window.currentQuestionIdx < quiz.questions.length) {
        showQuestion();
    } else {
        finishQuiz();
    }
}


/* ============================================================
   ثبت نهایی مسابقه در Google Apps Script
   محاسبه امتیاز فقط در سمت سرور انجام می‌شود
   ============================================================ */

function finishQuiz() {

    if (window.quizSubmitting) return;

    var quiz = window.currentQuiz;

    if (!quiz || !currentUser || !currentUser.memberId) {
        alert('❌ اطلاعات مسابقه یا کاربر معتبر نیست');
        return;
    }

    window.quizSubmitting = true;

    var content = document.getElementById('quizContent');

    if (content) {
        content.innerHTML =
            '<div style="padding:30px;color:#ffd700">' +
            '⏳ در حال ثبت پاسخ‌ها و محاسبه امتیاز...</div>';
    }

    var url = ADMIN_URL + '?action=submitQuizAnswer'
        + '&quizId=' + encodeURIComponent(quiz.id)
        + '&user=' + encodeURIComponent(currentUser.memberId)
        + '&name=' + encodeURIComponent(
            'حساب ' + currentUser.username +
            ' (عضو ' + currentUser.memberId + ')'
        )
        + '&answers=' + encodeURIComponent(
            JSON.stringify(window.userAnswers)
        );

    fetch(url, { cache: 'no-cache' })

        .then(function(response) {

            if (!response.ok) {
                throw new Error('ارتباط با اسکریپت ناموفق بود');
            }

            return response.json();
        })

        .then(function(data) {

            if (!data || data.ok !== true) {
                throw new Error(
                    data && data.error
                        ? data.error
                        : 'ثبت پاسخ مسابقه ناموفق بود'
                );
            }

            var score = Number(data.score) || 0;
            var maxScore = Number(data.maxScore) || 0;

            var percent = maxScore > 0
                ? Math.round((score / maxScore) * 100)
                : 0;

            localStorage.setItem(
                'quiz_done_' + quiz.id + '_' + currentUser.memberId,
                'true'
            );

            window.quizSubmitting = false;

            var emoji = percent >= 80 ? '🏆'
                : percent >= 60 ? '🎉'
                : percent >= 40 ? '👍'
                : '💪';

            var html =
                '<div style="padding:20px;text-align:center">' +

                '<div style="font-size:4rem;margin-bottom:10px">' +
                emoji + '</div>' +

                '<h2 style="color:#ffd700;margin-bottom:10px">' +
                'مسابقه تمام شد!</h2>' +

                '<div style="font-size:2.5rem;font-weight:900;' +
                'color:#22c55e;margin-bottom:8px">' +
                score + ' از ' + maxScore + '</div>' +

                '<div style="color:rgba(255,255,255,.6);margin-bottom:16px">' +
                '⭐ ' + score + ' امتیاز به حساب شما اضافه شد</div>' +

                '<div style="background:rgba(255,255,255,.05);' +
                'border-radius:12px;padding:12px;margin-bottom:16px">' +

                '<div style="color:rgba(255,255,255,.5);font-size:.8rem">' +
                'درصد موفقیت</div>' +

                '<div style="font-size:1.5rem;font-weight:900;color:#ffd700">' +
                percent + '%</div></div>' +

                '<button onclick="document.getElementById(\'quizOverlay\').remove()" ' +
                'style="width:100%;padding:14px;border:none;border-radius:12px;' +
                'background:linear-gradient(135deg,#ffd700,#ff9d00);' +
                'color:#1a1a2e;font-weight:900;cursor:pointer;' +
                'font-size:1rem;font-family:tahoma">✅ بستن</button>' +

                '</div>';

            var el = document.getElementById('quizContent');

            if (el) {
                el.innerHTML = html;
            }
        })

        .catch(function(error) {

            console.error('خطا در ثبت مسابقه:', error);

            window.quizSubmitting = false;

            var el = document.getElementById('quizContent');

            if (el) {
                el.innerHTML =
                    '<div style="padding:25px;text-align:center;color:#ff6b6b">' +
                    '<div style="font-size:2rem">❌</div>' +
                    '<p>' + escapeQuizText(error.message) + '</p>' +
                    '<button onclick="finishQuiz()" ' +
                    'style="padding:12px 20px;border:0;border-radius:10px;' +
                    'background:#ffd700;color:#17172b;font-weight:bold;' +
                    'cursor:pointer;font-family:tahoma">تلاش مجدد برای ثبت</button>' +
                    '</div>';
            }
        });
}
