// ===== friends-tabs-popup.js - Upar wale 7 button -> 1 Popup me =====
// Lagana: sirf ye 1 line, </body> se pehle, friends.html me:
// <script src="friends-tabs-popup.js"></script>
// Purani friends-tabs.js wali line hata do, ye wali lagao.
// Kaam: Upar wali lambi button-patti gayab, sirf 1 Menu button rahega.
// Popup me: Accepted / Request Aayi / Sent / Block / World / Settings / Home
// Har dost ke saath Date + Time + Present / Past / Future
(function(){
  "use strict";
  var TABS = [
    {id:"accepted", label:"💚 Accepted", empty:"Koi accepted dost nahi hai"},
    {id:"incoming", label:"📩 Request Aayi", empty:"Koi nayi Request nahi aayi hai"},
    {id:"sent", label:"📤 Sent", empty:"Tune kisi ko Request nahi bheji hai"},
    {id:"blocked", label:"🔴 Block", empty:"Kisi ko Block nahi kiya hai"},
    {id:"world", label:"🌍 World", empty:"World me koi dost nahi dikha"}
  ];
  var CUR = "accepted";
  var DATA = {accepted:[], incoming:[], sent:[], blocked:[], world:[]};
  function myUid(){ try{ return localStorage.getItem("auth_uid")||localStorage.getItem("customer_uid")||localStorage.getItem("MY_OWN_UID")||""; }catch(e){ return ""; } }
  function myDb(){ try{ return window._fbDb || (window.firebase && window.firebase.database && window.firebase.database()) || null; }catch(e){ return null; } }
  function esc(t){ return String(t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function fmtTime(ts){
    if(!ts) return {date:"—", time:"", when:"Past"};
    var d = new Date(Number(ts)); if(isNaN(d.getTime())) return {date:"—", time:"", when:"Past"};
    var today = new Date(); var sameDay = d.toDateString()===today.toDateString();
    var when = sameDay ? "Present • Aaj" : (d.getTime() > Date.now() ? "Future" : "Past");
    return {date: d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}), time: d.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}), when: when};
  }
  function timeAgo(ts){
    if(!ts) return "";
    var diff = Date.now()-Number(ts);
    if(diff<0) return "Aane wali";
    var m = Math.floor(diff/60000); if(m<1) return "Abhi";
    if(m<60) return m+" min pehle";
    var h = Math.floor(m/60); if(h<24) return h+" ghante pehle";
    return Math.floor(h/24)+" din pehle";
  }
  function hideTopMenu(){
    var tm = document.querySelector(".topmenu");
    if(tm) tm.style.display = "none";
  }
  function buildPopup(){
    if(document.getElementById("dostMenuPopup")) return;
    var css = document.createElement("style");
    css.textContent = "#dostMenuBtn{display:flex;align-items:center;justify-content:center;gap:8px;width:calc(100% - 20px);margin:10px;padding:13px;border:none;border-radius:999px;background:linear-gradient(135deg,#ff7043,#e65100);color:#fff;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 6px 16px rgba(230,81,0,.3);}"
      + "#dostMenuPopup{display:none;position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99999;align-items:flex-end;justify-content:center;}"
      + "#dostMenuPopup.open{display:flex;}"
      + "#dostMenuBox{background:#fff;width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 14px 20px;}"
      + ".dostMenuTab{width:100%;text-align:left;border:none;padding:12px 12px;border-radius:12px;font-weight:800;font-size:14px;cursor:pointer;margin-bottom:6px;background:#fff8f0;color:#333;}"
      + ".dostMenuTab.on{background:linear-gradient(135deg,#00c853,#00b0ff);color:#fff;}"
      + ".dostItem{display:flex;gap:10px;align-items:center;padding:10px;border-bottom:1px solid #f0f0f0;}"
      + ".dostItem img{width:44px;height:44px;border-radius:50%;object-fit:cover;}"
      + ".dostBadge{font-size:11px;font-weight:800;padding:3px 8px;border-radius:999px;background:#e8f5e9;color:#2e7d32;}";
    document.head.appendChild(css);
    var btn = document.createElement("button");
    btn.id = "dostMenuBtn";
    btn.type = "button";
    btn.textContent = "☰ Dost Menu — Accepted / Request / Sent / Block / World";
    btn.onclick = function(){ openPopup(); };
    var hero = document.getElementById("hero");
    if(hero && hero.parentElement) hero.parentElement.insertBefore(btn, hero);
    else document.body.insertBefore(btn, document.body.firstChild);
    var pop = document.createElement("div");
    pop.id = "dostMenuPopup";
    pop.innerHTML = '<div id="dostMenuBox">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;"><b style="font-size:17px;">👥 Dost Menu</b><button type="button" id="dostMenuClose" style="border:none;background:#eee;padding:8px 12px;border-radius:999px;font-weight:800;">✕ Band</button></div>'
      + '<div style="font-size:12px;color:#888;margin:6px 0 10px;">Button dabao, uski list neeche khul jayegi — Date + Time ke saath</div>'
      + '<div id="dostMenuTabs"></div>'
      + '<div id="dostMenuList"></div>'
      + '<div id="dostMenuNote" style="font-size:12px;color:#888;text-align:center;padding:8px;"></div>'
      + '<button type="button" onclick="location.href=\'settings.html\'" style="width:100%;border:none;padding:12px;border-radius:999px;font-weight:800;margin-top:8px;background:#000;color:#fff;">⚙️ Settings</button>'
      + '<button type="button" onclick="location.href=\'index.html\'" style="width:100%;border:none;padding:12px;border-radius:999px;font-weight:800;margin-top:6px;background:#e65100;color:#fff;">🏠 Home</button>'
      + '</div>';
    document.body.appendChild(pop);
    pop.onclick = function(e){ if(e.target===pop) closePopup(); };
    document.getElementById("dostMenuClose").onclick = closePopup;
  }
  function openPopup(){ var p=document.getElementById("dostMenuPopup"); if(p) p.classList.add("open"); renderTabs(); renderList(); }
  function closePopup(){ var p=document.getElementById("dostMenuPopup"); if(p) p.classList.remove("open"); }
  function renderTabs(){
    var box = document.getElementById("dostMenuTabs"); if(!box) return;
    var h = "";
    TABS.forEach(function(t){
      var on = (t.id===CUR) ? " on" : "";
      h += '<button type="button" class="dostMenuTab'+on+'" data-tab="'+t.id+'">'+t.label+' ('+DATA[t.id].length+')</button>';
    });
    box.innerHTML = h;
    box.querySelectorAll(".dostMenuTab").forEach(function(b){
      b.onclick = function(){ CUR = b.getAttribute("data-tab"); renderTabs(); renderList(); };
    });
  }
  function renderList(){
    var list = document.getElementById("dostMenuList");
    var note = document.getElementById("dostMenuNote");
    if(!list) return;
    var arr = DATA[CUR] || [];
    var tab = TABS.filter(function(t){ return t.id===CUR; })[0];
    if(note) note.textContent = arr.length ? ("Total: "+arr.length+" • "+tab.label) : tab.empty;
    if(!arr.length){ list.innerHTML = '<div style="text-align:center;color:#999;padding:16px;font-size:13px;">'+tab.empty+'</div>'; return; }
    var h = "";
    arr.forEach(function(f){
      var ft = fmtTime(f.ts);
      var pic = f.photo ? '<img src="'+f.photo.replace(/"/g,"&quot;")+'">' : '<span style="font-size:26px;">👤</span>';
      var action = "";
      if(CUR==="incoming") action = '<button type="button" onclick="window.dostMenuAct(\'accept\',\''+f.uid+'\')" style="background:#25D366;color:#fff;border:none;padding:7px 12px;border-radius:999px;font-weight:800;">✓ Accept</button><button type="button" onclick="window.dostMenuAct(\'reject\',\''+f.uid+'\')" style="background:#eee;border:none;padding:7px 12px;border-radius:999px;font-weight:800;">✕ Reject</button>';
      if(CUR==="blocked") action = '<button type="button" onclick="window.dostMenuAct(\'unblock\',\''+f.uid+'\')" style="background:#ff7043;color:#fff;border:none;padding:7px 12px;border-radius:999px;font-weight:800;">Unblock</button>';
      if(CUR==="accepted") action = '<button type="button" onclick="location.href=\'chat-box.html?uid='+f.uid+'\'" style="background:#00b0ff;color:#fff;border:none;padding:7px 12px;border-radius:999px;font-weight:800;">💬 Chat</button>';
      if(CUR==="world") action = '<button type="button" onclick="location.href=\'friends.html\'" style="background:#7b1fa2;color:#fff;border:none;padding:7px 12px;border-radius:999px;font-weight:800;">👁️ Dekho</button>';
      h += '<div class="dostItem"><div>'+pic+'</div><div style="flex:1;"><b style="font-size:14px;">'+esc(f.name||"Friend")+'</b><div style="font-size:12px;color:#666;">📅 '+ft.date+' • 🕐 '+ft.time+' • '+timeAgo(f.ts)+'</div><div style="margin-top:3px;"><span class="dostBadge">'+ft.when+'</span></div></div><div style="display:flex;gap:6px;">'+action+'</div></div>';
    });
    list.innerHTML = h;
  }
  window.dostMenuAct = function(act, uid){
    try{
      var db = myDb(); var me = myUid();
      if(!db || !me){ alert("Pehle login karo"); return; }
      if(act==="accept"){ db.ref("friendRequests/"+me+"/"+uid+"/status").set("accepted"); db.ref("friends/"+me+"/"+uid).set({uid:uid, name:"Friend", ts:Date.now(), status:"accepted"}); alert("✅ Accept ho gaya"); }
      if(act==="reject"){ db.ref("friendRequests/"+me+"/"+uid+"/status").set("rejected"); alert("✕ Reject ho gaya"); }
      if(act==="unblock"){ db.ref("blocked/"+me+"/"+uid).remove(); alert("✅ Unblock ho gaya"); }
      setTimeout(loadAll, 500);
    }catch(e){}
  };
  function fromLocal(){
    try{
      var fr = JSON.parse(localStorage.getItem("fr_myfriends")||"[]");
      fr.forEach(function(f){
        var nm = typeof f==="string" ? f : (f.name||f.profileName||"Friend");
        var id = typeof f==="string" ? nm : (f.uid||f._uid||nm);
        DATA.accepted.push({uid:id, name:nm, photo:(typeof f==="object" ? (f.photoUrl||f.photo||"") : ""), ts: Date.now()});
        DATA.world.push({uid:id, name:nm, photo:(typeof f==="object" ? (f.photoUrl||f.photo||"") : ""), ts: Date.now()});
      });
    }catch(e){}
  }
  function loadAll(){
    DATA = {accepted:[], incoming:[], sent:[], blocked:[], world:[]};
    fromLocal();
    buildPopup(); hideTopMenu(); renderTabs(); renderList();
    var db = myDb(); var me = myUid();
    if(!db || !me) return;
    var paths = [["incoming","friendRequests/"+me],["sent","sentRequests/"+me],["sent","friendRequestsSent/"+me],["blocked","blocked/"+me],["accepted","friends/"+me],["world","customer_profiles"]];
    var done = 0;
    paths.forEach(function(pp){
      db.ref(pp[1]).once("value").then(function(s){
        var v = s.val()||{}; var arr = Array.isArray(v) ? v : Object.values(v);
        if(pp[0]==="world" && !Array.isArray(v)){
          Object.keys(v).forEach(function(k){ var r=v[k]||{}; if(k!==me) DATA.world.push({uid:k, name:r.profileName||r.name||"Friend", photo:r.profilePhoto||r.photo||"", ts: Date.now()}); });
        } else {
          arr.forEach(function(r){
            if(!r) return;
            var item = {uid: r.fromUid||r.uid||r.toUid||"", name: r.fromName||r.name||r.toName||"Friend", photo: r.photo||r.fromPhoto||"", ts: r.ts||r.time||r.createdAt||Date.now()};
            if(pp[0]==="incoming" && (r.status==="pending"||r.status==="sent"||!r.status)) DATA.incoming.push(item);
            if(pp[0]==="sent" && (r.status==="pending"||r.status==="sent"||!r.status)) DATA.sent.push(item);
            if(pp[0]==="blocked") DATA.blocked.push(item);
            if(pp[0]==="accepted") DATA.accepted.push(item);
          });
        }
        done++;
        if(done>=paths.length){
          ["accepted","incoming","sent","blocked","world"].forEach(function(k){
            var seen={}; DATA[k]=DATA[k].filter(function(x){ var key=(x.uid||x.name).toLowerCase(); if(seen[key]) return false; seen[key]=1; return true; });
            DATA[k].sort(function(a,b){ return (b.ts||0)-(a.ts||0); });
          });
          var btn = document.getElementById("dostMenuBtn");
          if(btn) btn.textContent = "☰ Dost Menu — Accepted ("+DATA.accepted.length+") • Request ("+DATA.incoming.length+") • Sent ("+DATA.sent.length+") • Block ("+DATA.blocked.length+")";
          renderTabs(); renderList();
        }
      }).catch(function(){ done++; if(done>=paths.length){ renderTabs(); renderList(); } });
    });
  }
  function start(){ buildPopup(); hideTopMenu(); renderTabs(); renderList(); setTimeout(loadAll, 800); setInterval(loadAll, 8000); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", start); else start();
})();