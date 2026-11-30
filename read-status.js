// TELEMAX: xabar ko'rilgan/ko'rilmagan belgisi (✓ / ✓✓).
// Firebase Realtime DB da har bir xabarga readAt timestamp yozamiz.
(function () {
"use strict";

if (typeof rtdb === "undefined" || typeof getChatId !== "function" || !document.getElementById("messages")) {
 console.log("read-status.js: asosiy kod topilmadi");
 return;
}

var readListeners = {};
var msgReadAt = {}; // chatId -> {msgKey: readAt}
var currentReadRef = null;
var currentReadHandler = null;

function $(id) { return document.getElementById(id); }

// Xabar render qilinganda chaqiriladi: vaqt yoniga ✓ qo'shamiz
function decorateMessage(el, key) {
 if (!el || !key) return;
 var time = el.querySelector(".msgtime");
 if (!time) return;

 // Avvalgi belgini o'chirish
 var old = time.querySelector(".tm-tick");
 if (old) old.remove();

 var tick = document.createElement("span");
 tick.className = "tm-tick";
 tick.style.cssText = "display:inline-block;margin-left:6px;font-size:13px;letter-spacing:-2px;";

 var isMine = el.classList.contains("mine");
 if (!isMine) {
  // Boshqalarning xabarlariga belgi qo'ymaymiz
  return;
 }

 var readAt = 0;
 var chatId = currentUser && activeChat ? getChatId(currentUser.uid, activeChat) : null;
 if (chatId && msgReadAt[chatId] && msgReadAt[chatId][key]) {
  readAt = msgReadAt[chatId][key];
 }

 if (readAt) {
  tick.textContent = "✓✓";
  tick.style.color = "#38bdf8";
 } else {
  tick.textContent = "✓";
  tick.style.color = "rgba(255,255,255,.65)";
 }
 time.appendChild(tick);
}

// Har safar xabar o'zgarganda readAt ni yangilash
function startReadListener(chatId) {
 stopReadListener();
 if (!chatId) return;
 var ref = rtdb.ref("chats/" + chatId + "/reads");
 var handler = ref.on("value", function (snap) {
  msgReadAt[chatId] = snap.val() || {};
  refreshTicks();
 });
 currentReadRef = ref;
 currentReadHandler = handler;
}

function stopReadListener() {
 if (currentReadRef) {
  try { currentReadRef.off("value", currentReadHandler); } catch (e) {}
 }
 currentReadRef = null;
 currentReadHandler = null;
}

function refreshTicks() {
 var box = $("messages");
 if (!box) return;
 Array.prototype.forEach.call(box.querySelectorAll(".msg"), function (el) {
  var key = el.dataset.key;
  if (key) decorateMessage(el, key);
 });
}

// Chat ochilganda: boshqa odamning xabarlarini o'qilgan deb belgilaymiz
function markMyReads(chatId) {
 if (!currentUser) return;
 var msgs = (typeof cacheGet === "function" ? cacheGet("msgs_" + chatId, []) : []) || [];
 if (!msgs.length) return;

 var updates = {};
 var now = Date.now();
 msgs.forEach(function (m) {
  if (m.senderId && m.senderId !== currentUser.uid && m._key) {
   updates["reads/" + m._key] = now;
  }
 });
 if (Object.keys(updates).length) {
  rtdb.ref("chats/" + chatId).update(updates).catch(function (e) {
   console.error("READ MARK ERROR:", e);
  });
 }
}

// renderMessages ni o'rash
var origRender = window.renderMessages;
if (typeof origRender === "function") {
 window.renderMessages = function (list) {
  var result = origRender.apply(this, arguments);
  var chatId = currentUser && activeChat ? getChatId(currentUser.uid, activeChat) : null;
  if (chatId) {
   var box = $("messages");
   if (box) {
    Array.prototype.forEach.call(box.querySelectorAll(".msg"), function (el) {
     if (el.dataset.key) decorateMessage(el, el.dataset.key);
    });
   }
   markMyReads(chatId);
  }
  return result;
 };
}

// openChat ni o'rash
var origOpen = window.openChat;
if (typeof origOpen === "function") {
 window.openChat = function (friendId) {
  var result = origOpen.apply(this, arguments);
  if (currentUser && friendId) {
   var chatId = getChatId(currentUser.uid, friendId);
   startReadListener(chatId);
   setTimeout(function () { markMyReads(chatId); }, 800);
  }
  return result;
 };
}

// closeChat ni o'rash
var origClose = window.closeChat;
if (typeof origClose === "function") {
 window.closeChat = function () {
  stopReadListener();
  return origClose.apply(this, arguments);
 };
}

// ============ Xabar yuborilganda o'qilganini tekshirish ============
// sendMessage ichida push().key olinmaydi, shuning uchun render orqali ishlaymiz
// (renderda data._key bo'ladi, keyin readAt ga qaraymiz)

console.log("TELEMAX read-status.js loaded");
})();
