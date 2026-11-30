// user-fix.js - EK FILE, SAB FILE KE LIYE
// Kaam: User ko uska hi Detail / Thinking / Message dikhana
// Past + Present + Future teeno, Local + Firebase dono se
// Dusre User ka data kabhi nahi dikhega

(function(){
  if(window.__USER_FIX_LOADED) return;
  window.__USER_FIX_LOADED = true;

  // 1. APNA UID - ?login= sabse pehle, phir auth_uid
  function getLoginUid(){
    try{ var m=location.search.match(/[?&]login=([^&]+)/); return m?decodeURIComponent(m[1]):""; }catch(e){ return ""; }
  }
  function getMyUid(){
    try{
      var lg=getLoginUid();
      if(lg){ try{ if(localStorage.getItem("auth_uid")!==lg) localStorage.setItem("auth_uid",lg); }catch(e){} return lg; }
      return localStorage.getItem("auth_uid")||"";
    }catch(e){ return ""; }
  }
  function getPageOwner(){
    // Friend ka page hai to uska UID, nahi to apna UID
    try{
      var m=location.search.match(/[?&]uid=([^&]+)/); if(m) return decodeURIComponent(m[1]);
      m=location.search.match(/[?&]cid=([^&]+)/); if(m) return decodeURIComponent(m[1]);
    }catch(e){}
    return getMyUid();
  }
  function isUidLike(s){
    s=String(s||"").trim();
    if(!s||s==="-") return false;
    if(s.indexOf("@")!==-1) return false;
    if(s.indexOf(" ")!==-1) return false;
    if(/^[A-Za-z0-9_-]{20,}$/.test(s)&&/[0-9]/.test(s)&&/[A-Za-z]/.test(s)) return true;
    return false;
  }
  function getMyName(){
    try{
      var PP=JSON.parse(localStorage.getItem("my_profile")||"{}");
      var n=PP.profileName||PP.name||"";
      if(n&&!isUidLike(n)) return n;
    }catch(e){}
    try{
      var n2=localStorage.getItem("customer_name")||localStorage.getItem("my_name")||"";
      if(n2&&!isUidLike(n2)) return n2;
    }catch(e){}
    return "";
  }
  window.getMyUid = window.getMyUid || getMyUid;
  window.getPageOwner = getPageOwner;
  window.__isUidLike = isUidLike;

  // 2. PAST / PRESENT / FUTURE - date se
  function tagOf(dateStr){
    try{
      var d=new Date();
      var t=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
      if(!dateStr) return "📌 Past";
      if(dateStr<t) return "📌 Past";
      if(dateStr===t) return "🟢 Aaj / Present";
      return "🔮 Future";
    }catch(e){ return "📌 Past"; }
  }
  window.tagOf = window.tagOf || tagOf;

  function split3(arr){
    var past=[], present=[], future=[];
    (arr||[]).slice().sort(function(a,b){ return (b.time||0)-(a.time||0); }).forEach(function(m){
      var t=tagOf(m.date);
      if(t.indexOf("Future")!==-1) future.push(m);
      else if(t.indexOf("Present")!==-1 || t.indexOf("Aaj")!==-1) present.push(m);
      else past.push(m);
    });
    return {past:past, present:present, future:future};
  }
  window.split3 = split3;

  // 3. USER KA SAVE - Local + Firebase dono me, usi UID se
  window.saveUserDetailToFirebase = function(DETAILS, THINKINGS){
    try{
      var u=getMyUid(); if(!u) return;
      var nm=getMyName();
      if(DETAILS){
        try{ localStorage.setItem("customer_details_"+u, JSON.stringify(DETAILS)); }catch(e){}
        try{ localStorage.setItem("customer_details", JSON.stringify(DETAILS)); }catch(e){}
      }
      if(THINKINGS){
        try{ localStorage.setItem("customer_thinkings_"+u, JSON.stringify(THINKINGS)); }catch(e){}
        try{ localStorage.setItem("customer_thinkings", JSON.stringify(THINKINGS)); }catch(e){}
      }
      // Firebase - window._fbDb ho to usi se, nahi to firebase.database() se
      var db=null;
      try{ db = window._fbDb || (window.firebase ? firebase.database() : null); }catch(e){}
      if(db && u){
        if(DETAILS) db.ref("customer_details/"+u).set(DETAILS);
        if(THINKINGS) db.ref("customer_thinkings/"+u).set(THINKINGS);
        db.ref("customer_profiles/"+u).update({ profileName:nm, name:nm, details:DETAILS||null, thinkings:THINKINGS||null, updatedAt:Date.now() });
      }
    }catch(e){}
  };

  // 4. USER KA LOAD - Firebase se User ko uska hi data dikhao
  window.loadUserTimelineFromFirebase = function(cb){
    try{
      var owner=getPageOwner(); if(!owner) { if(cb) cb([],[]); return; }
      var db=null;
      try{ db = window._fbDb || (window.firebase ? firebase.database() : null); }catch(e){}
      if(!db){ if(cb) cb([],[]); return; }
      var gotD=null, gotT=null;
      function done(){
        if(gotD!==null && gotT!==null && cb) cb(gotD, gotT);
      }
      db.ref("customer_details/"+owner).once("value").then(function(s){
        var a=[]; s.forEach(function(c){ a.push(c.val()); });
        gotD=a; done();
      }).catch(function(){ gotD=[]; done(); });
      db.ref("customer_thinkings/"+owner).once("value").then(function(s){
        var a=[]; s.forEach(function(c){ a.push(c.val()); });
        gotT=a; done();
      }).catch(function(){ gotT=[]; done(); });
    }catch(e){ if(cb) cb([],[]); }
  };

  // 5. TIMEDATALIST me auto-load - agar DETAILS / THINKINGS wali file hai to
  // Ye purane loadAll ko nahi todta, sirf Firebase wala data bhar deta hai
  document.addEventListener("DOMContentLoaded", function(){
    try{
      var isTimeline = !!(document.getElementById("tabDetail") || document.getElementById("tabThinking") || document.getElementById("list"));
      if(!isTimeline) return;
      // friend-view me mat chalao
      if(location.pathname.indexOf("friend-view")!==-1 || location.pathname.indexOf("friend-profile")!==-1) return;
      setTimeout(function(){
        window.loadUserTimelineFromFirebase(function(d, t){
          try{
            if(d && d.length && window.DETAILS !== undefined){ window.DETAILS = d; }
            if(t && t.length && window.THINKINGS !== undefined){ window.THINKINGS = t; }
            if(typeof window.renderAll==="function") window.renderAll();
            else if(typeof window.renderDetail==="function") window.renderDetail();
          }catch(e){}
        });
      }, 800);
    }catch(e){}
  });

})();
