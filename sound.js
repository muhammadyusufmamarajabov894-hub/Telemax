// TELEMAX: xabar yuborilganda qisqa ovoz (Web Audio API, fayl kerak emas).
(function () {
"use strict";

if (typeof rtdb === "undefined" || typeof getChatId !== "function") {
 console.log("sounds.js: asosiy kod topilmadi");
 return;
}

var ctx = null;
var enabled = true;
try { enabled = localStorage.getItem("tm_sound_sent") !== "0"; } catch (e) {}

function ensureCtx() {
 if (ctx) return ctx;
 var AC = window.AudioContext || window.webkitAudioContext;
 if (!AC) return null;
 try { ctx = new AC(); } catch (e) { return null; }
 return ctx;
}

// "Shlip" ovozi: 800Hz -> 1200Hz, 80ms (Telegram uslubi)
function playSent() {
 if (!enabled) return;
 var c = ensureCtx();
 if (!c) return;
 if (c.state === "suspended") c.resume();

 var osc = c.createOscillator();
 var gain = c.createGain();

 osc.type = "sine";
 osc.frequency.setValueAtTime(800, c.currentTime);
 osc.frequency.exponentialRampToValueAtTime(1200, c.currentTime + 0.06);

 gain.gain.setValueAtTime(0.0001, c.currentTime);
 gain.gain.exponentialRampToValueAtTime(0.12, c.currentTime + 0.01);
 gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.09);

 osc.connect(gain);
 gain.connect(c.destination);
 osc.start(c.currentTime);
 osc.stop(c.currentTime + 0.1);
}

// sendMessage ni o'rash — faqat matn bo'lsa ovoz
var origSend = window.sendMessage;
if (typeof origSend === "function") {
 window.sendMessage = function () {
  var input = document.getElementById("message");
  var hadText = input && input.value.trim().length > 0;
  var result = origSend.apply(this, arguments);
  if (hadText) playSent();
  return result;
 };
}

// media.js yuborganda ham ovoz (u window.sendMessage ni chaqirmaydi,
// lekin push() dan keyin playSent ni qo'lda chaqirishimiz mumkin)
window.tmPlaySent = playSent;

// Sozlama
window.tmSetSound = function (on) {
 enabled = !!on;
 try { localStorage.setItem("tm_sound_sent", on ? "1" : "0"); } catch (e) {}
};

console.log("TELEMAX sounds.js loaded");
})();
