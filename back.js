// TELEMAX: telefonning "orqaga" tugmasi ilovadan chiqib ketmasdan, bir qadam orqaga qaytaradi.
// Tartib: xabar menyusi -> AI -> rasm -> sozlamalar -> chat -> tab -> (keyin chiqish).
(function () {
"use strict";

function $(id) { return document.getElementById(id); }
function hidden(id) { var e = $(id); return !e || e.classList.contains("hidden"); }
function call(name) { if (typeof window[name] === "function") window[name](); }

function aiDoc() {
 try { var f = document.querySelector("#aiOverlay iframe"); return f ? f.contentDocument : null; }
 catch (e) { return null; }
}

// Eng ustidagi oyna birinchi turadi
var LAYERS = [
 { open: function () { var m = $("tmMenu"); return !!m && m.style.display === "block"; },
   close: function () { var b = $("tmMenuBg"); if (b) b.click(); } },

 { open: function () { var m = $("tmFwd"); return !!m && m.style.display === "flex"; },
   close: function () { $("tmFwd").style.display = "none"; } },

 { open: function () { var d = aiDoc(), el = d && d.getElementById("drawer"); return !!el && el.classList.contains("open"); },
   close: function () { var d = aiDoc(), b = d && d.getElementById("drawerBg"); if (b) b.click(); } },

 { open: function () { var o = $("aiOverlay"); return !!o && o.classList.contains("open"); },
   close: function () { $("aiOverlay").classList.remove("open"); } },

 { open: function () { return !hidden("viewer"); },
   close: function () { $("viewer").classList.add("hidden"); } },

 { open: function () { return !hidden("tmStoryViewer"); },
   close: function () { call("closeStoryViewer"); } },

 { open: function () { return !hidden("tmSettingSubpage"); },
   close: function () { call("closeSettingSubpage"); } },

 { open: function () { return !hidden("qrOverlay"); },
   close: function () { call("closeQR"); } },

 { open: function () { return !hidden("editOverlay"); },
   close: function () { call("closeEditProfile"); } },

 { open: function () { return !hidden("settingsOverlay"); },
   close: function () { call("closeSettings"); } },

 { open: function () { return !hidden("profileOverlay"); },
   close: function () { call("closeProfileMenu"); } },

 { open: function () { return !hidden("attachMenu"); },
   close: function () { $("attachMenu").classList.add("hidden"); } },

 { open: function () { var m = $("tgMenu"); return !!m && m.classList.contains("open"); },
   close: function () { $("tgMenu").classList.remove("open"); } },

 { open: function () { var h = $("tgHeader"); return !!h && h.classList.contains("tg-searching"); },
   close: function () { var b = $("tgSearchBack"); if (b) b.click(); } },

 { open: function () { return !hidden("chatPage"); },
   close: function () { call("closeChat"); } },

 { open: function () { var a = document.querySelector(".tg-nav-item.active"); return !!a && a.getAttribute("data-v") !== "chats"; },
   close: function () { var c = document.querySelector('.tg-nav-item[data-v="chats"]'); if (c) c.click(); } }
];

function safe(fn) { try { return fn(); } catch (e) { return false; } }

function openCount() {
 var n = 0;
 for (var i = 0; i < LAYERS.length; i++) if (safe(LAYERS[i].open)) n++;
 return n;
}

function closeTop() {
 for (var i = 0; i < LAYERS.length; i++) {
  if (safe(LAYERS[i].open)) {
   try { LAYERS[i].close(); } catch (e) {}
   return true;
  }
 }
 return false;
}

// ---------- Xabar ----------
var toast = document.createElement("div");
toast.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#000c;color:#fff;" +
 "padding:9px 16px;border-radius:20px;font-size:14px;z-index:9999;display:none;pointer-events:none";
document.body.appendChild(toast);
var toastTimer = null;
function showToast(t) {
 toast.textContent = t;
 toast.style.display = "block";
 clearTimeout(toastTimer);
 toastTimer = setTimeout(function () { toast.style.display = "none"; }, 2200);
}

// ---------- Tarix (history) ----------
// depth = biz qo'shgan yozuvlar soni: 1 (asosiy "qo'riqchi") + ochiq oynalar soni.
// Chrome foydalanuvchi bosmagan holda qo'shilgan yozuvlarni o'tkazib yuboradi,
// shuning uchun yozuvlar faqat tap qilingandan keyin qo'shiladi.
var depth = 0;
var ignore = 0;
var ignoreTimer = null;
var lastGesture = 0;
var pending = false;
var exitUntil = 0;   // "yana bir marta bosing" oynasi: shu vaqtgacha qo'riqchi qaytarilmaydi

function canPush() {
 if (navigator.userActivation) return navigator.userActivation.isActive;
 return Date.now() - lastGesture < 4000;
}

function sync() {
 pending = false;
 var want = 1 + openCount();

 // Chiqish oynasi ochiq: ikkinchi "orqaga" ilovani yopishi uchun qo'riqchi qo'shmaymiz
 if (Date.now() < exitUntil && want === 1 && depth === 0) return;

 if (want > depth) {
  if (!canPush()) return;
  while (depth < want) {
   history.pushState({ tm: depth + 1 }, "");
   depth++;
  }
 } else if (want < depth) {
  var n = depth - want;
  depth = want;
  ignore++;
  clearTimeout(ignoreTimer);
  ignoreTimer = setTimeout(function () { ignore = 0; }, 700);
  history.go(-n);
 }
}

function schedule() {
 if (pending) return;
 pending = true;
 setTimeout(sync, 0);
}

window.addEventListener("popstate", function () {
 if (ignore > 0) { ignore--; return; }
 if (depth <= 0) return;

 depth--;
 var closed = 0;
 var limit = Math.max(0, depth - 1);
 var guard = 0;
 while (openCount() > limit && guard++ < 20) {
  if (!closeTop()) break;
  closed++;
 }

 if (depth === 0 && closed === 0) {
  showToast("Chiqish uchun yana bir marta bosing");
  exitUntil = Date.now() + 2500;
 }
 schedule();
});

["touchend", "click", "keydown"].forEach(function (ev) {
 document.addEventListener(ev, function () { lastGesture = Date.now(); exitUntil = 0; schedule(); }, true);
});

new MutationObserver(schedule).observe(document.body, {
 attributes: true,
 subtree: true,
 attributeFilter: ["class", "style"]
});

// AI sahifasi (iframe) ichidagi chatlar paneli ham kuzatiladi
var aiFrame = document.querySelector("#aiOverlay iframe");
if (aiFrame) {
 aiFrame.addEventListener("load", function () {
  try {
   var d = aiFrame.contentDocument;
   new MutationObserver(schedule).observe(d.documentElement, {
    attributes: true, subtree: true, attributeFilter: ["class"]
   });
   d.addEventListener("click", function () { lastGesture = Date.now(); schedule(); }, true);
  } catch (e) {}
 });
}
})();
