// timeline-save.js - EK FILE - Jo bhi Send karo, Firebase + Website dono me Save + Show
// KAAM: Message / Detail / Thinking / Photo / Album / Comment - sab ka Save + Load

function tlOwner(){ try{ if(typeof msgOwner==="function" && msgOwner()) return msgOwner(); }catch(e){} try{ if(typeof getMyUid==="function") return getMyUid(); }catch(e){} try{ return localStorage.getItem("auth_uid")||"me"; }catch(e){ return "me"; } }

function tlSave(localKey, fbPath, arr){
  try{ localStorage.setItem(localKey, JSON.stringify(arr||[])); }catch(e){}
  try{
    if(window._fbDb && fbPath) window._fbDb.ref(fbPath).set(arr||[])
    .then(function(){ console.log("Firebase me save ho gaya: "+fbPath); })
    .catch(function(e){ console.log("Firebase save fail: "+e.message); });
  }catch(e){}
}

function tlLoad(localKey, fbPath, cb){
  try{
    if(window._fbDb && fbPath) window._fbDb.ref(fbPath).once("value").then(function(s){
      var a=[]; s.forEach(function(c){ a.push(c.val()); });
      if(a.length){ try{ localStorage.setItem(localKey, JSON.stringify(a)); }catch(e){} if(cb) cb(a); }
    }).catch(function(e){ console.log("Firebase load fail: "+e.message); });
  }catch(e){}
}

// 1st Grid - MAIN SAVE
function saveTimelineMsg(){
  var inp = document.getElementById("msgInput"); if(!inp || !inp.value.trim()){ alert("Pehle Message likho"); return; }
  var owner = tlOwner();
  var arr = [];
  try{ arr = JSON.parse(localStorage.getItem("group_msgs_"+owner)||"[]"); }catch(e){ arr=[]; }
  if(typeof getGroupMsgs==="function"){ try{ var g=getGroupMsgs(); if(g && g.length) arr=g; }catch(e){} }
  if(typeof MSGS!=="undefined" && MSGS.length) arr = MSGS;
  var m = { text: inp.value.trim(), senderUid: (typeof getMyUid==="function"?getMyUid():""), senderName: (typeof getMyName==="function"?getMyName():""), who: (typeof getMyName==="function"?getMyName():""), time: Date.now(), date: new Date().toISOString().slice(0,10), privacy: "Public", boxOwner: owner, owner: owner, type: "group_msg" };
  arr.unshift(m);
  tlSave("group_msgs_"+owner, "group_msgs/"+owner+"/messages", arr);
  if(typeof MSGS!=="undefined") MSGS = arr;
  if(typeof saveGroupMsgs==="function"){ try{ saveGroupMsgs(arr); }catch(e){} }
  inp.value="";
  if(typeof renderMessages==="function") renderMessages();
  else if(typeof renderAll==="function") renderAll();
  else if(typeof showGroupMsgs==="function") showGroupMsgs();
}

// ==== YE WALA CODE AB ISI FILE ME ADD KAR DIYA HAI - ALAG SCRIPT LAGANE KI ZAROORAT NAHI ====
// Button sendMsg1st() ko bulata hai, isliye yahi se save hoga
function sendMsg1st(){ return saveTimelineMsg(); }
function sendMsg(){ return saveTimelineMsg(); }

// renderMessages() actionBtns1st() ko bulata hai, isliye yahi se button banenge
function actionBtns1st(m){
  if(typeof actionBtns==="function"){ try{ return actionBtns(m, false); }catch(e){} }
  var owner = false;
  try{ owner = (typeof isOwnerNow==="function" ? isOwnerNow() : false); }catch(e){}
  if(owner) return '<button class="btn" onclick="editMsg(this)">✏️ Edit</button><button class="btn" onclick="hideMsg(this,'+(m.time||0)+')">🗑️ Hide/Delete</button><button class="btn" onclick="commentMsg(this)">💬 Comment</button>';
  return '<button class="btn" onclick="commentMsg(this)">💬 Comment</button><span class="pill">🔒 Sirf dekh sakte ho</span>';
}

// Detail
function saveTimelineDetail(){
  var inp = document.getElementById("detailInput"); if(!inp || !inp.value.trim()){ alert("Pehle Detail likho"); return; }
  var owner = tlOwner();
  var arr = []; try{ arr = JSON.parse(localStorage.getItem("customer_details_"+owner)||localStorage.getItem("customer_details")||"[]"); }catch(e){ arr=[]; }
  var m = { text: inp.value.trim(), senderUid: (typeof getMyUid==="function"?getMyUid():""), who: (typeof getMyName==="function"?getMyName():""), time: Date.now(), date: new Date().toISOString().slice(0,10), boxOwner: owner };
  arr.unshift(m);
  tlSave("customer_details_"+owner, "customer_details/"+owner, arr);
  inp.value="";
  if(typeof renderAll==="function") renderAll();
  else if(typeof renderDetail==="function") renderDetail();
}

// Thinking
function saveTimelineThinking(){
  var inp = document.getElementById("thinkingInput"); if(!inp || !inp.value.trim()){ alert("Pehle Thinking likho"); return; }
  var owner = tlOwner();
  var arr = []; try{ arr = JSON.parse(localStorage.getItem("customer_thinkings_"+owner)||localStorage.getItem("customer_thinkings")||"[]"); }catch(e){ arr=[]; }
  var m = { text: inp.value.trim(), senderUid: (typeof getMyUid==="function"?getMyUid():""), who: (typeof getMyName==="function"?getMyName():""), time: Date.now(), date: new Date().toISOString().slice(0,10), boxOwner: owner };
  arr.unshift(m);
  tlSave("customer_thinkings_"+owner, "customer_thinkings/"+owner, arr);
  inp.value="";
  if(typeof renderAll==="function") renderAll();
  else if(typeof renderThinking==="function") renderThinking();
}

// Photo / Album
function saveTimelinePhoto(photoUrl, albumName){
  if(!photoUrl){ alert("Pehle Photo chuno"); return; }
  var owner = tlOwner();
  var arr = []; try{ arr = JSON.parse(localStorage.getItem("customer_albums_"+owner)||"[]"); }catch(e){ arr=[]; }
  var m = { photo: photoUrl, album: albumName||"My Album", senderUid: (typeof getMyUid==="function"?getMyUid():""), who: (typeof getMyName==="function"?getMyName():""), time: Date.now(), date: new Date().toISOString().slice(0,10), boxOwner: owner };
  arr.unshift(m);
  tlSave("customer_albums_"+owner, "customer_albums/"+owner, arr);
  if(typeof renderAll==="function") renderAll();
}

// Comment - 2nd Grid + Popup
function saveTimelineComment(){
  var inp = document.getElementById("commentInput") || document.getElementById("commentPopupInput"); if(!inp || !inp.value.trim()){ alert("Pehle Comment likho"); return; }
  var owner = tlOwner();
  var arr = []; try{ arr = JSON.parse(localStorage.getItem("group_comments_"+owner)||"[]"); }catch(e){ arr=[]; }
  if(typeof COMMENTS!=="undefined" && COMMENTS.length) arr = COMMENTS;
  var m = { text: inp.value.trim(), senderUid: (typeof getMyUid==="function"?getMyUid():""), senderName: (typeof getMyName==="function"?getMyName():""), who: (typeof getMyName==="function"?getMyName():""), time: Date.now(), date: new Date().toISOString().slice(0,10), boxOwner: owner };
  arr.unshift(m);
  tlSave("group_comments_"+owner, "group_comments/"+owner+"/messages", arr);
  if(typeof COMMENTS!=="undefined") COMMENTS = arr;
  inp.value="";
  if(typeof closeCommentPopup==="function") closeCommentPopup();
  if(typeof renderMessages==="function") renderMessages();
  else if(typeof renderAll==="function") renderAll();
}
function sendCommentPopup(){ return saveTimelineComment(); }
function sendComment(){ return saveTimelineComment(); }

// Load All - Page khulte hi Firebase se lao
function loadTimelineAll(){
  var owner = tlOwner(); if(!owner || owner==="me") return;
  tlLoad("group_msgs_"+owner, "group_msgs/"+owner+"/messages", function(a){ if(typeof MSGS!=="undefined") MSGS=a; if(typeof renderMessages==="function") renderMessages(); else if(typeof renderAll==="function") renderAll(); });
  tlLoad("customer_details_"+owner, "customer_details/"+owner, function(a){ if(typeof renderAll==="function") renderAll(); });
  tlLoad("customer_thinkings_"+owner, "customer_thinkings/"+owner, function(a){ if(typeof renderAll==="function") renderAll(); });
  tlLoad("group_comments_"+owner, "group_comments/"+owner+"/messages", function(a){ if(typeof COMMENTS!=="undefined") COMMENTS=a; if(typeof renderMessages==="function") renderMessages(); });
  tlLoad("customer_albums_"+owner, "customer_albums/"+owner, function(a){ if(typeof renderAll==="function") renderAll(); });
}
setTimeout(loadTimelineAll, 800);