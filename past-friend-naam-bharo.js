// past-friend-naam-bharo.js - Past friend ka naam Firebase save data se profile me bharo
// UPDATE: login_sessions/email_links hai hi nahi, ab customers/users/guestUsers se lega
(function(){
  function chalao(){
    try{
      if(!window.firebase || !firebase.database){ setTimeout(chalao, 800); return; }
      var db = window._fbDb || firebase.database();
      var jankari = {}; // uid -> {name, email, phone, photo}

      function jodo(uid, v){
        if(!uid || !v) return;
        if(!jankari[uid]) jankari[uid] = {};
        var nm = v.name || v.profileName || v.customer_name || v.customerName || v.displayName || v.username || "";
        if(nm && nm !== "User" && nm !== "Friend" && !jankari[uid].name) jankari[uid].name = nm;
        var em = v.email || v.customer_email || v.login_email || "";
        if(em && !jankari[uid].email) jankari[uid].email = em;
        var ph = v.phone || v.profilePhone || v.mobile || v.customer_phone || "";
        if(ph && !jankari[uid].phone) jankari[uid].phone = ph;
        var photo = v.photo || v.profilePhoto || v.photoURL || v.customer_photo || "";
        if(photo && !jankari[uid].photo) jankari[uid].photo = photo;
      }

      Promise.all([
        db.ref("customers").once("value").catch(function(){ return null; }),
        db.ref("users").once("value").catch(function(){ return null; }),
        db.ref("guestUsers").once("value").catch(function(){ return null; })
      ]).then(function(res){
        res.forEach(function(snap){
          if(!snap) return;
          snap.forEach(function(ch){
            var v = ch.val() || {};
            // Sirf usi friend ki ID se jodo, dusre ka data nahi milega
            var uid = v.uid || v.id || v.userId || v.auth_uid || "";
            if(!uid && ch.key && ch.key.length > 15) uid = ch.key;
            jodo(uid, v);
          });
        });

        Object.keys(jankari).forEach(function(uid){
          var j = jankari[uid];
          if(!j.name && j.email) j.name = j.email.split("@")[0];
          if(!j.name && !j.email && !j.phone) return;
          var ref = db.ref("customer_profiles/" + uid);
          ref.once("value").then(function(s){
            var P = s.val() || {};
            var upd = {};
            var purana = P.profileName || P.name || "";
            if(j.name && (!purana || purana === "User" || purana === "Friend")) upd.profileName = j.name;
            if(j.email && !P.email) upd.email = j.email;
            if(j.phone && !P.profilePhone && !P.phone) upd.profilePhone = j.phone;
            if(j.photo && !P.profilePhoto && !P.photo) upd.profilePhoto = j.photo;
            if(!P.createdAt) upd.createdAt = P.lastLoginAt || Date.now();
            upd.uid = uid;
            if(Object.keys(upd).length) ref.update(upd).catch(function(){});
          }).catch(function(){});
        });
      }).catch(function(){});
    }catch(e){}
  }
  chalao();
})();