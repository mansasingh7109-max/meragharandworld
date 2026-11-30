// detail-thinking.js - SIRF Detail / Thinking ke liye alag file
// Message box isme hai hi nahi, isliye Message box bigdega nahi
// Kaam: Profile wali dibbi + Timeline wali dibbi - dono se Detail / Thinking uthake User ko dikhana

(function(){
  if(window.__DETAIL_THINKING_LOADED) return;
  window.__DETAIL_THINKING_LOADED = true;

  function dedup(arr){
    var seen={}, res=[];
    (arr||[]).forEach(function(m){
      if(!m) return;
      if(typeof m==="string") m={text:m, time:Date.now(), date:new Date().toISOString().slice(0,10)};
      if(!m.text) return;
      var k=(m.text||"")+"|"+(m.time||"");
      if(seen[k]) return; seen[k]=1; res.push(m);
    });
    return res;
  }

  function getOwner(){
    try{
      if(typeof msgOwner==="function") return msgOwner();
      return localStorage.getItem("auth_uid")||"";
    }catch(e){ return ""; }
  }

  function loadFromLocal(){
    try{
      // 1. Timeline wali dibbi - customer_details / customer_thinkings
      var owner = getOwner();
      var d=[], t=[];
      try{
        var v1 = JSON.parse(localStorage.getItem("customer_details")||"[]");
        if(Array.isArray(v1)) d = d.concat(v1);
      }catch(e){}
      try{
        var v2 = JSON.parse(localStorage.getItem("customer_thinkings")||"[]");
        if(Array.isArray(v2)) t = t.concat(v2);
      }catch(e){}
      if(owner){
        try{
          var v3 = JSON.parse(localStorage.getItem("customer_details_"+owner)||"[]");
          if(Array.isArray(v3)) d = d.concat(v3);
        }catch(e){}
        try{
          var v4 = JSON.parse(localStorage.getItem("customer_thinkings_"+owner)||"[]");
          if(Array.isArray(v4)) t = t.concat(v4);
        }catch(e){}
      }
      // 2. Profile wali dibbi - my_profile ke andar
      try{
        var pp = JSON.parse(localStorage.getItem("my_profile")||"{}");
        if(pp.details) d = d.concat(pp.details);
        if(pp.thinkings) t = t.concat(pp.thinkings);
      }catch(e){}
      if(typeof DETAILS!=="undefined") DETAILS = dedup(DETAILS.concat(d));
      if(typeof THINKINGS!=="undefined") THINKINGS = dedup(THINKINGS.concat(t));
    }catch(e){}
  }

  function loadFromFirebase(){
    try{
      var owner = getOwner();
      if(!owner) return;
      var db = null;
      try{ db = window._fbDb || (window.firebase ? firebase.database() : null); }catch(e){}
      if(!db) return;
      // Timeline wali dibbi
      db.ref("customer_details/"+owner).once("value").then(function(s){
        var a=[]; s.forEach(function(c){ a.push(c.val()); });
        if(typeof DETAILS!=="undefined") DETAILS = dedup(DETAILS.concat(a));
        showOnly();
      }).catch(function(){});
      db.ref("customer_thinkings/"+owner).once("value").then(function(s){
        var a=[]; s.forEach(function(c){ a.push(c.val()); });
        if(typeof THINKINGS!=="undefined") THINKINGS = dedup(THINKINGS.concat(a));
        showOnly();
      }).catch(function(){});
      // Profile wali dibbi
      db.ref("customer_profiles/"+owner).once("value").then(function(s){
        var P = s.val()||{};
        var d2 = P.details || [];
        var t2 = P.thinkings || [];
        if(!Array.isArray(d2)) d2 = Object.keys(d2).map(function(k){ return d2[k]; });
        if(!Array.isArray(t2)) t2 = Object.keys(t2).map(function(k){ return t2[k]; });
        if(typeof DETAILS!=="undefined") DETAILS = dedup(DETAILS.concat(d2));
        if(typeof THINKINGS!=="undefined") THINKINGS = dedup(THINKINGS.concat(t2));
        showOnly();
      }).catch(function(){});
    }catch(e){}
  }

  // SIRF Detail / Thinking ko dobara dikhao - Message ko chhedo mat
  function showOnly(){
    try{ if(typeof renderDetail==="function") renderDetail(); }catch(e){}
    try{ if(typeof renderThinking==="function") renderThinking(); }catch(e){}
  }

  function rescue(){
    loadFromLocal();
    showOnly();
    loadFromFirebase();
  }

  if(document.readyState==="loading"){
    document.addEventListener("DOMContentLoaded", function(){ setTimeout(rescue, 800); setTimeout(rescue, 2500); });
  }else{
    setTimeout(rescue, 800);
    setTimeout(rescue, 2500);
  }

  // Save bhi alag se - Detail / Thinking save ho to dono dibbi me jaye
  window.saveDetailThinking = function(){
    try{
      var owner = getOwner();
      if(typeof DETAILS!=="undefined") try{ localStorage.setItem("customer_details_"+owner, JSON.stringify(DETAILS)); }catch(e){}
      if(typeof THINKINGS!=="undefined") try{ localStorage.setItem("customer_thinkings_"+owner, JSON.stringify(THINKINGS)); }catch(e){}
      var db = null;
      try{ db = window._fbDb || (window.firebase ? firebase.database() : null); }catch(e){}
      if(db && owner){
        if(typeof DETAILS!=="undefined") db.ref("customer_details/"+owner).set(DETAILS);
        if(typeof THINKINGS!=="undefined") db.ref("customer_thinkings/"+owner).set(THINKINGS);
      }
    }catch(e){}
  };
})();