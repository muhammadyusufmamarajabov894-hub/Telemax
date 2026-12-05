// TELEMAX: Premium animatsiyalar (silliq o'tishlar, ripple, glow, skeleton).
// Asosiy kod ishlamasa, hech narsani buzmaydi.
(function () {
"use strict";

if (typeof document === "undefined") return;

// ============================================================
// 1. CSS ANIMATSIYALAR
// ============================================================
var css = document.createElement("style");
css.textContent = `
/* ---------- Umumiy o'tishlar ---------- */
*{ -webkit-tap-highlight-color: transparent; }
button, .chat-row, .user, .msg, .avatar {
  transition: transform .15s cubic-bezier(.4,0,.2,1),
              opacity .2s ease,
              background-color .15s ease,
              box-shadow .2s ease;
}
button:active, .chat-row:active, .user:active {
  transform: scale(0.97);
}
.tg-nav-item:active .tg-nav-ico { transform: scale(0.88); }

/* ---------- Sahifa o'tishlari ---------- */
.tg-view.on {
  animation: tmFadeSlideIn .28s cubic-bezier(.4,0,.2,1);
}
@keyframes tmFadeSlideIn {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}

#chatPage:not(.hidden) {
  animation: tmChatOpen .32s cubic-bezier(.4,0,.2,1);
}
@keyframes tmChatOpen {
  from { opacity: 0; transform: translateX(30px); }
  to   { opacity: 1; transform: translateX(0); }
}

/* ---------- Xabar paydo bo'lishi ---------- */
.msg {
  animation: tmMsgIn .35s cubic-bezier(.34,1.56,.64,1);
}
@keyframes tmMsgIn {
  0%   { opacity: 0; transform: translateY(20px) scale(.92); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
.msg.mine {
  animation: tmMsgMineIn .35s cubic-bezier(.34,1.56,.64,1);
}
@keyframes tmMsgMineIn {
  0%   { opacity: 0; transform: translateX(20px) scale(.92); }
  100% { opacity: 1; transform: translateX(0) scale(1); }
}

/* ---------- Chatlar ro'yxati (stagger) ---------- */
.chat-row, .user {
  animation: tmRowIn .4s cubic-bezier(.4,0,.2,1) backwards;
}
.chat-row:nth-child(1),.user:nth-child(1){animation-delay:.02s}
.chat-row:nth-child(2),.user:nth-child(2){animation-delay:.06s}
.chat-row:nth-child(3),.user:nth-child(3){animation-delay:.10s}
.chat-row:nth-child(4),.user:nth-child(4){animation-delay:.14s}
.chat-row:nth-child(5),.user:nth-child(5){animation-delay:.18s}
.chat-row:nth-child(6),.user:nth-child(6){animation-delay:.22s}
.chat-row:nth-child(7),.user:nth-child(7){animation-delay:.26s}
.chat-row:nth-child(8),.user:nth-child(8){animation-delay:.30s}
@keyframes tmRowIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ---------- Avatar online glow ---------- */
.tm-online-dot {
  animation: tmPulse 2s ease-in-out infinite;
}
@keyframes tmPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(34,197,94,.7); }
  50%      { box-shadow: 0 0 0 6px rgba(34,197,94,0); }
}

/* ---------- Ripple effekt ---------- */
.tm-ripple {
  position: relative;
  overflow: hidden;
}
.tm-ripple .tm-ripple-wave {
  position: absolute;
  border-radius: 50%;
  background: rgba(255,255,255,.35);
  transform: scale(0);
  animation: tmRipple .6s ease-out;
  pointer-events: none;
}
body.light .tm-ripple .tm-ripple-wave {
  background: rgba(0,0,0,.15);
}
@keyframes tmRipple {
  to { transform: scale(4); opacity: 0; }
}

/* ---------- Spinner ---------- */
.tm-spinner {
  display: inline-block;
  width: 18px; height: 18px;
  border: 2.5px solid rgba(255,255,255,.25);
  border-top-color: #38bdf8;
  border-radius: 50%;
  animation: tmSpin .8s linear infinite;
  vertical-align: middle;
}
body.light .tm-spinner {
  border-color: rgba(0,0,0,.15);
  border-top-color: #0284c7;
}
@keyframes tmSpin { to { transform: rotate(360deg); } }

/* ---------- Skeleton loading ---------- */
.tm-skeleton {
  background: linear-gradient(90deg, var(--card) 25%, var(--active) 50%, var(--card) 75%);
  background-size: 200% 100%;
  animation: tmShimmer 1.5s infinite;
  border-radius: 8px;
}
@keyframes tmShimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.tm-skeleton-row {
  display: flex; align-items: center; gap: 14px; padding: 12px 16px;
}
.tm-skeleton-avatar {
  width: 58px; height: 58px; border-radius: 50%; flex-shrink: 0;
}
.tm-skeleton-line {
  height: 14px; border-radius: 7px; margin-bottom: 8px;
}

/* ---------- Typing dots (AI yozayotganda) ---------- */
.tm-typing {
  display: inline-flex; gap: 4px; align-items: center; padding: 4px 0;
}
.tm-typing span {
  width: 7px; height: 7px; border-radius: 50%; background: #8ec1ff;
  animation: tmTyping 1.4s infinite ease-in-out;
}
.tm-typing span:nth-child(2) { animation-delay: .2s; }
.tm-typing span:nth-child(3) { animation-delay: .4s; }
@keyframes tmTyping {
  0%, 80%, 100% { transform: scale(.6); opacity: .5; }
  40%           { transform: scale(1);  opacity: 1; }
}

/* ---------- Premium header glow ---------- */
#tgHeader {
  position: sticky;
  transition: box-shadow .3s ease;
}
#tgHeader.tm-scrolled {
  box-shadow: 0 4px 20px rgba(0,0,0,.15);
}

/* ---------- Bottom nav active indicator ---------- */
.tg-nav-item.active .tg-nav-ico {
  animation: tmNavPop .35s cubic-bezier(.34,1.56,.64,1);
}
@keyframes tmNavPop {
  0%   { transform: scale(1); }
  50%  { transform: scale(1.15); }
  100% { transform: scale(1); }
}

/* ---------- Fab tugma pulse ---------- */
.tg-fab {
  animation: tmFabFloat 3s ease-in-out infinite;
}
@keyframes tmFabFloat {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-4px); }
}

/* ---------- Badge pop ---------- */
.badge, .tg-count, .tg-nav-badge.on {
  animation: tmBadgePop .3s cubic-bezier(.34,1.56,.64,1);
}
@keyframes tmBadgePop {
  0%   { transform: scale(0); }
  70%  { transform: scale(1.2); }
  100% { transform: scale(1); }
}

/* ---------- Shimmer for logos ---------- */
.tg-logo {
  background-size: 200% auto;
  background-image: linear-gradient(135deg, #38bdf8 0%, #2b95f0 50%, #38bdf8 100%);
  animation: tmLogoShine 3s linear infinite;
}
@keyframes tmLogoShine {
  0%   { background-position: 0% center; }
  100% { background-position: 200% center; }
}

/* ---------- Story ring rotation ---------- */
.tm-story-ring:not(.add) {
  animation: tmStorySpin 8s linear infinite;
}
@keyframes tmStorySpin {
  to { transform: rotate(360deg); }
}
.tm-story-ring:not(.add) .tm-story-inner {
  animation: tmStorySpinBack 8s linear infinite;
}
@keyframes tmStorySpinBack {
  to { transform: rotate(-360deg); }
}

/* ---------- Toast ---------- */
#tmToast {
  animation: tmToastIn .3s cubic-bezier(.34,1.56,.64,1);
}
@keyframes tmToastIn {
  from { opacity: 0; transform: translate(-50%, 20px); }
  to   { opacity: 1; transform: translate(-50%, 0); }
}

/* ---------- Reduced motion ---------- */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
`;
document.head.appendChild(css);

// ============================================================
// 2. RIPPLE EFFEKTI (barcha tugmalar)
// ============================================================
function attachRipple(el) {
  if (!el || el.dataset.tmRipple) return;
  el.dataset.tmRipple = "1";
  el.classList.add("tm-ripple");
  el.addEventListener("pointerdown", function (e) {
    var rect = el.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    var wave = document.createElement("span");
    wave.className = "tm-ripple-wave";
    wave.style.width = wave.style.height = size + "px";
    wave.style.left = (e.clientX - rect.left - size / 2) + "px";
    wave.style.top  = (e.clientY - rect.top  - size / 2) + "px";
    el.appendChild(wave);
    setTimeout(function () { wave.remove(); }, 650);
  });
}

function applyRipple() {
  var selectors = [
    "button",
    ".chat-row",
    ".user",
    ".tg-nav-item",
    ".tg-tab",
    ".tg-ico",
    ".st-row",
    ".attach-item",
    ".tg-menu-item"
  ];
  selectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(attachRipple);
  });
}

// ============================================================
// 3. HAPTIC FEEDBACK (telefonda tebranish)
// ============================================================
function haptic(ms) {
  if (navigator.vibrate) {
    try { navigator.vibrate(ms || 10); } catch (e) {}
  }
}

document.addEventListener("click", function (e) {
  var t = e.target.closest("button, .chat-row, .user, .tg-nav-item, .tg-tab");
  if (t) haptic(8);
}, { passive: true });

// ============================================================
// 4. SCROLL SHADOW (header)
// ============================================================
function attachScrollShadow() {
  var header = document.getElementById("tgHeader");
  if (!header) return;
  var lastY = 0;
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (y > 8 && lastY <= 8) header.classList.add("tm-scrolled");
    else if (y <= 8) header.classList.remove("tm-scrolled");
    lastY = y;
  }, { passive: true });
}

// ============================================================
// 5. SKELETON LOADING (chatlar ro'yxati yuklanayotganda)
// ============================================================
function showChatSkeletons() {
  var box = document.getElementById("chatList");
  if (!box) return;
  // Agar allaqachon chatlar bo'lsa, skeleton ko'rsatmaymiz
  if (box.querySelector(".chat-row")) return;
  box.innerHTML = "";
  for (var i = 0; i < 4; i++) {
    var row = document.createElement("div");
    row.className = "tm-skeleton-row";
    row.innerHTML =
      '<div class="tm-skeleton tm-skeleton-avatar"></div>' +
      '<div style="flex:1">' +
      '  <div class="tm-skeleton tm-skeleton-line" style="width:60%"></div>' +
      '  <div class="tm-skeleton tm-skeleton-line" style="width:85%;height:11px"></div>' +
      '</div>';
    box.appendChild(row);
  }
}

// ============================================================
// 6. TYPING INDICATOR (AI javob yozayotganda)
// ============================================================
window.tmTypingHTML = function () {
  return '<div class="tm-typing"><span></span><span></span><span></span></div>';
};

// ============================================================
// 7. XABAR PAYDO BO'LISHINI KUZATISH
// ============================================================
function observeMessages() {
  var box = document.getElementById("messages");
  if (!box) return;
  var observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      m.addedNodes.forEach(function (node) {
        if (node.nodeType === 1 && node.classList.contains("msg")) {
          // Animatsiya CSS da bor, lekin yangi xabar paydo bo'lganda qayta ishga tushishi uchun
          node.style.animation = "none";
          void node.offsetWidth; // reflow
          node.style.animation = "";
        }
      });
    });
  });
  observer.observe(box, { childList: true });
}

// ============================================================
// 8. CHAT OCHILGANDA / YOPILGANDA
// ============================================================
var origOpenChat = window.openChat;
if (typeof origOpenChat === "function") {
  window.openChat = function () {
    haptic(15);
    var result = origOpenChat.apply(this, arguments);
    return result;
  };
}

var origCloseChat = window.closeChat;
if (typeof origCloseChat === "function") {
  window.closeChat = function () {
    haptic(10);
    var result = origCloseChat.apply(this, arguments);
    return result;
  };
}

// ============================================================
// 9. MUTATION OBSERVER: yangi tugmalar uchun ripple
// ============================================================
var globalObserver = new MutationObserver(function () {
  applyRipple();
});
globalObserver.observe(document.body, { childList: true, subtree: true });

// ============================================================
// 10. ISHGA TUSHIRISH
// ============================================================
function init() {
  applyRipple();
  attachScrollShadow();
  showChatSkeletons();
  observeMessages();

  // Chat ro'yxati skeleton olib tashlanmaguncha kutamiz
  setTimeout(function () {
    var box = document.getElementById("chatList");
    if (box) {
      var skeletons = box.querySelectorAll(".tm-skeleton-row");
      skeletons.forEach(function (s) { s.remove(); });
    }
  }, 2000);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

console.log("TELEMAX animations.js loaded ✨");
})();
