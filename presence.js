// TELEMAX: online / offline / oxirgi marta online.
// presence/$uid = {online: bool, lastSeen: number}
(function () {
"use strict";

if (typeof rtdb === "undefined" || typeof getChatId !== "function") {
 console.log("presence.js: asosiy kod topilmadi");
 return;
}

var onlineMap = {};          // uid -> {online, lastSeen}
var presenceHandler = null;
var myPresenceRef = null;
var currentFriend = null;
var friendRef = null;
var friendHandler = null;

function $(id) { return document.getElementById(id); }

// ============ O'z holatim ============
function setupMyPresence() {
 if (!currentUser || typeof firebase === "undefined") return;
 var uid = currentUser.uid;

 if (!myPresenceRef) {
  myPresenceRef = rtdb.ref("presence/" + uid);
 }

 var connectedRef = rtdb.ref(".info/connected");
 connectedRef.on("value", function (snap) {
  if (snap.val() !== true) return;
  myPresenceRef.onDisconnect().update({
   online: false,
   lastSeen: firebase.database.ServerValue.TIMESTAMP
  }).then(function () {
   myPresenceRef.update({
    online: true,
    lastSeen: firebase.database.ServerValue.TIMESTAMP
   });
  });
 });
}

function teardownMyPresence() {
 if (myPresenceRef) {
  try {
   myPresenceRef.onDisconnect().update({
    online: false,
    lastSeen: firebase.database.ServerValue.TIMESTAMP
   });
   myPresenceRef.off();
  } catch (e) {}
  myPresenceRef = null;
 }
}

// ============ Hamma holatini kuzatish ============
function startAllPresence() {
 if (presenceHandler) return;
 presenceHandler = rtdb.ref("presence").on("value", function (snap) {
  onlineMap = snap.val() || {};
  decorateChatRows();
  renderUsersDots();
  updateFriendHeader();
 });
}

function stopAllPresence() {
 if (presenceHandler) {
  try { rtdb.ref("presence").off("value", presenceHandler); } catch (e) {}
 }
 presenceHandler = null;
 onlineMap = {};
}

// ============ Yordamchilar ============
function isOnline(uid) {
 return !!(onlineMap[uid] && onlineMap[uid].online);
}

function lastSeenText(uid) {
 var p = onlineMap[uid];
 if (!p) return "offline";
 if (p.online) return "online";
 if (!p.lastSeen) return "offline";
 var diff = Date.now() - p.lastSeen;
 if (diff < 0) return "online";
 if (diff < 60000) return "hozir online edi";
 if (diff < 3600000) return Math.floor(diff / 60000) + " daqiqa oldin";
 if (diff < 86400000) return Math.floor(diff / 3600000) + " soat oldin";
 return "uzoq vaqt oldin";
}

// ============ Chatlar ro'yxatida yashil nuqta ============
function decorateChatRows() {
 var box = $("chatList");
 if (!box) return;
 Array.prototype.forEach.call(box.querySelectorAll(".chat-row"), function (row) {
  var uid = row.dataset.uid;
  if (!uid) return;
  var avatar = row.querySelector(".avatar");
  if (!avatar) return;

  var dot = avatar.querySelector(".tm-online-dot");
  var online = isOnline(uid);

  if (online) {
   if (!dot) {
    dot = document.createElement("span");
    dot.className = "tm-online-dot";
    dot.style.cssText = "position:absolute;bottom:0;right:0;width:14px;height:14px;border-radius:50%;background:#22c55e;border:2px solid var(--bg);box-sizing:content-box;";
    avatar.style.position = "relative";
    avatar.appendChild(dot);
   }
  } else if (dot) {
   dot.remove();
  }
 });
}

// ============ Users ro'yxatida yashil nuqta ============
function renderUsersDots() {
 var box = $("users");
 if (!box) return;
 Array.prototype.forEach.call(box.querySelectorAll(".user"), function (row) {
  var avatar = row.querySelector(".avatar");
  if (!avatar) return;
  // uid topish qiyin, shuning uchun keyingi safar user renderida qo'shamiz
 });
}

// ============ Chat sarlavhasida online/last seen ============
function updateFriendHeader() {
 if (!currentFriend) return;
 var small = document.querySelector("#chatPage .chatperson small");
 if (!small) return;
 var p = onlineMap[currentFriend];
 if (!p) {
  small.textContent = "TELEMAX user";
  small.style.color = "";
  return;
 }
 if (p.online) {
  small.textContent = "● online";
  small.style.color = "#22c55e";
 } else {
  small.textContent = "oxirgi marta " + lastSeenText(currentFriend);
  small.style.color = "var(--muted)";
 }
}

window.tmUpdateFriendPresence = function (uid) {
 currentFriend = uid;
 updateFriendHeader();
};

// ============ openChat wrapper ============
var origOpen = window.openChat;
if (typeof origOpen === "function") {
 window.openChat = function (friendId) {
  var result = origOpen.apply(this, arguments);
  currentFriend = friendId;
  updateFriendHeader();
  return result;
 };
}

var origClose = window.closeChat;
if (typeof origClose === "function") {
 window.closeChat = function () {
  currentFriend = null;
  return origClose.apply(this, arguments);
 };
}

// ============ Auth state ============
// currentUser o'zgarganda
var origUpdateProfile = window.updateProfileDisplays;
if (typeof origUpdateProfile === "function") {
 window.updateProfileDisplays = function () {
  var result = origUpdateProfile.apply(this, arguments);
  if (currentUser) {
   setupMyPresence();
   startAllPresence();
  } else {
   teardownMyPresence();
   stopAllPresence();
  }
  return result;
 };
}

// Birinchi marta ham ishga tushirish
setTimeout(function () {
 if (currentUser) {
  setupMyPresence();
  startAllPresence();
 }
 // Chatlar ro'yxati render bo'lganda ham nuqtalarni qo'shamiz
 var list = $("chatList");
 if (list) {
  new MutationObserver(decorateChatRows).observe(list, { childList: true, subtree: true });
 }
 // Users ro'yxati uchun ham
 var users = $("users");
 if (users) {
  new MutationObserver(function () {
   Array.prototype.forEach.call(users.querySelectorAll(".user"), function (row) {
    // design.js dagi renderUsers avatar yoniga data-uid qo'shishi kerak
   });
  }).observe(users, { childList: true, subtree: true });
 }
}, 1000);

console.log("TELEMAX presence.js loaded");
})();
