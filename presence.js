// TELEMAX: online / offline / oxirgi marta online.
(function () {
"use strict";

if (typeof rtdb === "undefined" || typeof getChatId !== "function") {
 console.log("presence.js: asosiy kod topilmadi");
 return;
}

var presenceRef = null;
var presenceHandler = null;
var onlineMap = {}; // uid -> {online:bool, lastSeen:ts}
var currentFriend = null;
var friendRef = null;
var friendHandler = null;
var enabled = true;

try { enabled = localStorage.getItem("tm_show_online") !== "0"; } catch (e) {}

function $(id) { return document.getElementById(id); }

// ============ O'z holatimizni yozish ============
function setupMyPresence() {
 if (!currentUser || typeof firebase === "undefined") return;
 if (presenceRef) return;

 var uid = currentUser.uid;
 var ref = rtdb.ref("presence/" + uid);
 var connectedRef = rtdb.ref(".info/connected");

 connectedRef.on("value", function (snap) {
  if (snap.val() !== true) return;
  ref.onDisconnect().update({
   online: false,
   lastSeen: firebase.database.ServerValue.TIMESTAMP
  }).then(function () {
   ref.update({
    online: true,
    lastSeen: firebase.database.ServerValue.TIMESTAMP
   });
  });
 });

 presenceRef = ref;
}

function teardownMyPresence() {
 if (presenceRef) {
  try { presenceRef.onDisconnect().cancel(); presenceRef.off(); } catch (e) {}
  presenceRef = null;
 }
}

// ============ Boshqalarning holatini kuzatish ============
function startAllPresence() {
 if (presenceHandler) return;
 var ref = rtdb.ref("presence");
 presenceHandler = ref.on("value", function (snap) {
  onlineMap = snap.val() || {};
  updateChatListDots();
  updateFriendHeader();
  renderUsersDots();
 });
}

function stopAllPresence() {
 if (presenceHandler) {
  try { rtdb.ref("presence").off("value", presenceHandler); } catch (e) {}
  presenceHandler = null;
 }
 onlineMap = {};
}

function isOnline(uid) {
 return !!(onlineMap[uid] && onlineMap[uid].online);
}

function lastSeenText(uid) {
 var p = onlineMap[uid];
 if (!p) return "";
 if (p.online) return "online";
 if (!p.lastSeen) return "offline";
 var diff = Date.now() - p.lastSeen;
 if (diff < 60000) return "hozir online edi";
 if (diff < 3600000) return Math.floor(diff / 60000) + " daqiqa oldin";
 if (diff < 86400000) return Math.floor(diff / 3600000) + " soat oldin";
 return "uzoq vaqt oldin";
}

// ============ Chatlar ro'yxatida yashil nuqta ============
function updateChatListDots() {
 var box = $("chatList");
 if (!box) return;
 Array.prototype.forEach.call(box.querySelectorAll(".chat-row"), function (row) {
  var onclickStr = row.getAttribute("onclick") || "";
  // design.js dagi buildChatRow user.id ni beradi, lekin u onclick emas
 });
}

// design.js chat-row larni dinamik yaratadi, MutationObserver bilan kuzatamiz
var listObserver = new MutationObserver(function () {
 decorateChatRows();
});

function decorateChatRows() {
 var box = $("chatList");
 if (!box) return;
 Array.prototype.forEach.call(box.querySelectorAll(".chat-row"), function (row) {
  var avatar = row.querySelector(".avatar");
  if (!avatar) return;
  var dot = avatar.querySelector(".tm-online-dot");
  // uid ni qanday olsam bo'ladi? design.js row.onclick da user.id bor.
  // row.onclick funksiyasini o'qib bo'lmaydi. Shuning uchun avatar ichida
  // data-uid yozish kerak — design.js ni o'zgartirmasdan qiyin.
 });

 // Muqobil: avatar ichidagi birinchi harf + onlineMap ni solishtirish
 // Bu ishonchsiz. Shuning uchun design.js ga kichik qo'shimcha qo'shamiz.
    }
