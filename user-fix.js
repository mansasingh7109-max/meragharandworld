/* user-fix.js - SIRF 1 FILE, SAB FILE KA FIX | Old code delete nahi, sirf add hai */
/* Kaam: 1. User ka UID pakka karo 2. Dost ka UID Timeline/Profile me ghusne mat do 3. Purani dibbi + nayi dibbi dono ka old data milao */
(function(){
"use strict";
// 1. USER KA UID - login wala sabse pehle
function getMyUid(){
  try{
    var m = location.search.match(/[?&]login=([^&]+)/);
    if(m && decodeURIComponent(m[1])){ localStorage.setItem("auth_uid", decodeURIComponent(m[1])); return decodeURIComponent(m[1]); }
  }catch(e){}
  try{ return localStorage.getItem("auth_uid")||""; }catch(e){ return ""; }
}
var MY_UID = getMyUid();
window.MY_UID = MY_UID;
window.getUserUid = getMyUid;
window.getMyUidFix = getMyUid;

// 2. URL me dost ka uid aaya ho to Timeline/Profile me usko ignore karo
// Sirf friend-view.html me dost ka uid chalega, baaki sab me USER KA
try{
  var _f = (location.pathname.split("/").pop()||"").toLowerCase();
  var _hasUid = location.search.indexOf("uid=")!==-1 || location.search.indexOf("cid=")!==-1;
  if(_f!=="friend-view.html" && _hasUid && MY_UID){
    // URL saaf karo, par page reload mat karo - nahi to loop hoga
    try{ history.replaceState(null,"", location.pathname + (location.search.indexOf("login=")!==-1 ? "?login="+encodeURIComponent(MY_UID) : "")); }catch(e){}
  }
}catch(e){}

// 3. OLD DATA MILAO - purani dibbi + nayi dibbi
function _parse(k){
  try{ var v=localStorage.getItem(k); if(!v) return null; return JSON.parse(v); }catch(e){ return null; }
}
function _merge(base){
  var out=[], seen={};
  var keys=[];
  if(MY_UID) keys.push(base+"_"+MY_UID);
  keys.push(base);
  keys.push(base+"_me");
  if(MY_UID) keys.push(base+"_me_"+MY_UID);
  keys.forEach(function(k){
    var arr=_parse(k); if(!arr || !arr.length) return;
    arr.forEach(function(m){
      if(!m) return;
      var txt = (typeof m==="string") ? m : (m.text||m.msg||"");
      if(!txt) return;
      var kk = txt+"|"+(m.time||m.date||"");
      if(seen[kk]) return; seen[kk]=1;
      out.push(m);
    });
  });
  // my_profile ke andar wala Detail / Thinking bhi lo
  try{
    var pp=_parse("my_profile"); if(pp){ if(base==="customer_details" && pp.details) pp.details.forEach(function(m){ if(m && m.text){ var kk=m.text+"|"+(m.time||""); if(!seen[kk]){ seen[kk]=1; out.push(m); } } }); if(base==="customer_thinkings" && pp.thinkings) pp.thinkings.forEach(function(m){ if(m && m.text){ var kk=m.text+"|"+(m.time||""); if(!seen[kk]){ seen[kk]=1; out.push(m); } } }); }
  }catch(e){}
  try{
    var pp2=_parse("my_profile_"+MY_UID); if(pp2){ if(base==="customer_details" && pp2.details) pp2.details.forEach(function(m){ if(m && m.text){ var kk=m.text+"|"+(m.time||""); if(!seen[kk]){ seen[kk]=1; out.push(m); } } }); if(base==="customer_thinkings" && pp2.thinkings) pp2.thinkings.forEach(function(m){ if(m && m.text){ var kk=m.text+"|"+(m.time||""); if(!seen[kk]){ seen[kk]=1; out.push(m); } } }); }
  }catch(e){}
  return out;
}
function fixAll(){
  if(!MY_UID) return;
  try{
    var d=_merge("customer_details"); if(d.length) localStorage.setItem("customer_details_"+MY_UID, JSON.stringify(d));
    var t=_merge("customer_thinkings"); if(t.length) localStorage.setItem("customer_thinkings_"+MY_UID, JSON.stringify(t));
    var m=_merge("group_msgs"); var m2=_merge("profile_msgs"); var allM=m.concat(m2);
    // duplicate hatao
    var s={}, fm=[]; allM.forEach(function(x){ var kk=(x.text||"")+"|"+(x.time||""); if(!s[kk]){ s[kk]=1; fm.push(x); } });
    if(fm.length) localStorage.setItem("group_msgs_"+MY_UID, JSON.stringify(fm));
    var c=_merge("group_comments"); if(c.length) localStorage.setItem("group_comments_"+MY_UID, JSON.stringify(c));
    // my_profile ko bhi UID wali dibbi me bhar do
    var myP=_parse("my_profile"); if(myP && myP._uid!==MY_UID){
      // Dusre ka data hai to usko mat milao - apna alag rakho
    } else if(myP){
      myP._uid=MY_UID;
      if(d.length && (!myP.details || !myP.details.length)) myP.details=d;
      if(t.length && (!myP.thinkings || !myP.thinkings.length)) myP.thinkings=t;
      localStorage.setItem("my_profile_"+MY_UID, JSON.stringify(myP));
      localStorage.setItem("my_profile", JSON.stringify(myP));
    }
  }catch(e){}
}
fixAll();
// Page ke baad me save hua data bhi pakad lo
setTimeout(fixAll, 1000);
setTimeout(fixAll, 3000);

// 4. Dusri file ke function ko bhi User ka bana do - agar wo msgOwner() use karti hai
window.msgOwnerFix = function(){ return MY_UID; };
})();
