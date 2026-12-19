// email-mobile-bharo.js - Apna email-mobile Firebase save data se profile me bharo
(function(){
  function chalao(){
    try{
      if(!window.firebase || !firebase.auth){ setTimeout(chalao, 800); return; }
      firebase.auth().onAuthStateChanged(function(u){
        if(!u || !u.uid) return;
        try{
          var db = window._fbDb || firebase.database();
          var mila = {};
          function dekho(v){
            if(!v) return;
            var em = v.email || v.customer_email || v.login_email || "";
            var ph = v.phone || v.profilePhone || v.mobile || v.customer_phone || "";
            if(em && !mila.email) mila.email = em;
            if(ph && !mila.phone) mila.phone = ph;
          }
          Promise.all([
            db.ref("customers/" + u.uid).once("value").catch(function(){ return null; }),
            db.ref("users/" + u.uid).once("value").catch(function(){ return null; }),
            db.ref("guestUsers/" + u.uid).once("value").catch(function(){ return null; }),
            db.ref("customers").once("value").catch(function(){ return null; }),
            db.ref("users").once("value").catch(function(){ return null; })
          ]).then(function(res){
            res.slice(0,3).forEach(function(s){ if(s) dekho(s.val()); });
            res.slice(3).forEach(function(snap){
              if(!snap) return;
              snap.forEach(function(ch){
                var v = ch.val() || {};
                var uid = v.uid || v.id || v.userId || v.auth_uid || "";
                if(uid === u.uid) dekho(v);
              });
            });
            if(u.email && !mila.email) mila.email = u.email;
            if(!mila.email && !mila.phone) return;
            var upd = {};
            if(mila.email) upd.email = mila.email;
            if(mila.phone) upd.profilePhone = mila.phone;
            db.ref("customer_profiles/" + u.uid).update(upd).catch(function(){});
          }).catch(function(){});
        }catch(e){}
      });
    }catch(e){}
  }
  chalao();
})();