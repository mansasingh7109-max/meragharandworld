// world-friend-entry.js - Login wale friend ki World list entry + naam save
(function(){
  function localNaam(uid){
    try{
      var last = localStorage.getItem("last_auth_uid") || "";
      var cur  = localStorage.getItem("auth_uid") || "";
      // Purane friend ka naam naye me na jaye - ID match ho tabhi lo
      if(last && last !== uid) return "";
      if(cur && cur !== uid) return "";
      var cp = JSON.parse(localStorage.getItem("customer_profile") || "null");
      if(cp && (!cp._uid || cp._uid === uid) && (cp.profileName || cp.name)) return cp.profileName || cp.name;
      var lg = JSON.parse(localStorage.getItem("customer_login") || "null");
      if(lg && (!lg._uid || lg._uid === uid) && (lg.name || lg.profileName)) return lg.name || lg.profileName;
      var n = localStorage.getItem("customer_name") || "";
      if(n && n !== "User" && n !== "Friend") return n;
    }catch(e){}
    return "";
  }
  function chalao(){
    try{
      if(!window.firebase || !firebase.auth){ setTimeout(chalao, 800); return; }
      firebase.auth().onAuthStateChanged(function(u){
        if(!u || !u.uid) return;
        try{
          var db = window._fbDb || firebase.database();
          var ref = db.ref("customer_profiles/" + u.uid);
          ref.once("value").then(function(s){
            var P = s.val() || {};
            var purana = P.profileName || P.name || "";
            var nm = "";
            if(purana && purana !== "User" && purana !== "Friend") nm = purana;
            if(!nm) nm = u.displayName || "";
            if(!nm) nm = localNaam(u.uid);
            if(!nm && u.email) nm = u.email.split("@")[0];
            var upd = {};
            if(nm && nm !== purana) upd.profileName = nm;
            if(!P.profilePhoto && !P.photo && u.photoURL) upd.profilePhoto = u.photoURL;
            if(!P.createdAt) upd.createdAt = Date.now();
            upd.lastLoginAt = Date.now();
            upd.uid = u.uid;
            ref.update(upd);
          }).catch(function(){});
        }catch(e){}
      });
    }catch(e){}
  }
  chalao();
})();