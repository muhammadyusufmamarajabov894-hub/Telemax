// TELEMAX: xabar ko'rilgan/ko'rilmagan belgisi (✓ / ✓✓).
// chats/$chatId/reads/$msgId = timestamp (o'qilgan vaqt)
(function () {
"use strict";

if (typeof rtdb === "undefined" || typeof getChatId !== "function" || !document.getElementById("messages")) {
 console.log("read-status.js: asosiy kod topilmadi");
 return;
}

var msgReadAt = {};       // chatId -> {msgKey: readAt}
var currentChatId = null;
var readRef = null;
var readHandler = null;

function $(id) { return document.getElementById(id); }

function decorateAll() {
 var box = $("messages");
 if (!box || !currentUser || !activeChat) return;
 var chatId = getChatId(currentUser.uid, activeChat);
 var map = msgReadAt[chatId] || {};
 var keys = {};

 Array.prototype.forEach.call(box.querySelectorAll(".msg"), function (el) {
  var key = el.dataset.key;
  if (!key) return;
  keys[key] = true;

  var time = el.querySelector(".msgtime");
  if (!time) return;

  var old = time.querySelector(".tm-tick");
  if (old) old.remove();

  // FAQAT o'zimning xabarlarimga belgi qo'yamiz
  if (!el.classList.contains("mine")) return;

  var tick = document.createElement("span");
  tick.className = "tm-tick";
  tick.style.cssText = "display:inline-block;margin-left:6px;font-size:13px;letter-spacing:-2px;";
  if (map[key]) {
   tick.textContent = "✓✓";
   tick.style.color = "#38bdf8";
  } else {
   tick.textContent = "✓";
   tick.style.color = "rgba(255,255,255,.65)";
  }
  time.appendChild(tick);
 });
}

function startReadListener(chatId) {
 stopReadListener();
 currentChatId = chatId;

 var ref = rtdb.ref("chats/" + chatId + "/reads");
 readRef = ref;
 readHandler = ref.on("value", function (snap) {
  msgReadAt[chatId] = snap.val() || {};
  decorateAll();
 }, function (err) {
  console.error("READ LISTENER:", err);
 });
}

function stopReadListener() {
 if (readRef) {
  try { readRef.off("value", readHandler); } catch (e) {}
 }
 readRef = null;
 readHandler = null;
 currentChatId = null;
}

// Chatdagi boshqa odamning xabarlarini o'qilgan deb belgilash
function markAllRead(chatId) {
 if (!currentUser) return;
 var list = (typeof cacheGet === "function" ? cacheGet("msgs_" + chatId, []) : []) || [];
 if (!list.length) return;

 var updates = {};
 var now = Date.now();
 var changed = false;
 list.forEach(function (m) {
  if (m.senderId && m.senderId !== currentUser.uid && m._key) {
   updates["reads/" + m._key] = now;
   changed = true;
  }
 });
 if (changed) {
  rtdb.ref("chats/" + chatId).update(updates).catch(function (e) {
   console.error("READ MARK:", e);
  });
 }
}

// renderMessages ni o'rash
var origRender = window.renderMessages;
if (typeof origRender === "function") {
 window.renderMessages = function (list) {
  var result = origRender.apply(this, arguments);
  decorateAll();
  if (currentUser && activeChat) {
   var chatId = getChatId(currentUser.uid, activeChat);
   setTimeout(function () { markAllRead(chatId); }, 500);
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
   setTimeout(function () { markAllRead(chatId); }, 800);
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

console.log("TELEMAX read-status.js loaded");
})();
