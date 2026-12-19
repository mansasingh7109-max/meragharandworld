// friend-data-humesa-save.js - Har friend ka data humesa save + Mera Data button
(function(){
  function localVal(k){ try{ return localStorage.getItem(k) || ""; }catch(e){ return ""; } }
  function localObj(k){ try{ return JSON.parse(localStorage.getItem(k) || "null"); }catch(e){ return null; } }

  function meraDataButton(u, P){
    if(document.getElementById("meraDataBtn")) return;
    var b = document.createElement("button");
    b.id = "meraDataBtn";
    b.textContent = "👤 Mera Data";
    b.style.cssText = "position:fixed;right:12px;bottom:76px;z-index:99999;background:#7b1fa2;color:#fff;border:none;padding:10px 14px;border-radius:24px;font-weight:bold;font-size:14px;box-shadow:0 3px 10px rgba(0,0,0,.3);";
    b.onclick = function(){
      var purana = document.getElementById("meraDataBox");
      if(purana){ purana.remove(); return; }
      var box = document.createElement("div");
      box.id = "meraDataBox";
      box.style.cssText = "position:fixed;right:12px;bottom:126px;z-index:99999;background:#fff;border:2px solid #7b1fa2;border-radius:14px;padding:14px;width:270px;max-width:88vw;font-size:14px;color:#333;box-shadow:0 5px 18px rgba(0,0,0,.3);text-align:left;";
      function line(label, val){ return "<div style='margin:5px 0;'><b>" + label + ":</b> " + (val || "—") + "</div>"; }
      box.innerHTML =
        "<div style='font-weight:bold;color:#7b1fa2;font-size:16px;margin-bottom:6px;'>👤 Mera Save Data</div>" +
        (P.profilePhoto || P.photo ? "<img src='" + (P.profilePhoto || P.photo) + "' style='width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;margin-bottom:6px;'>" : "") +
        line("Naam", P.profileName || P.name) +
        line("Mobile", P.profilePhone || P.phone) +
        line("Email", P.email || u.email) +
        line("Account bana", P.createdAt ? new Date(P.createdAt).toLocaleString("hi-IN") : "") +
        line("Last login", P.lastLoginAt ? new Date(P.lastLoginAt).toLocaleString("hi-IN") : "") +
        "<div style='margin-top:8px;color:#2e7d32;font-size:12px;'>✅ Ye data humesa save hai. Dusre mobile se login karoge to bhi yahi milega.</div>";
      document.body.appendChild(box);
    };
    document.body.appendChild(b);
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
            var cp = localObj("customer_profile") || {};
            var lg = localObj("customer_login") || {};
            var sahiLocal = (!cp._uid || cp._uid === u.uid);
            var upd = {};
            var nm = P.profileName || P.name || u.displayName || (sahiLocal ? (cp.profileName || cp.name || lg.name) : "") || localVal("customer_name") || (u.email ? u.email.split("@")[0] : "");
            if(nm && nm !== "User" && nm !== "Friend") upd.profileName = nm;
            var photo = P.profilePhoto || P.photo || u.photoURL || (sahiLocal ? (cp.profilePhoto || cp.photo) : "") || localVal("customer_photo");
            if(photo) upd.profilePhoto = photo;
            var phone = P.profilePhone || P.phone || (sahiLocal ? (cp.profilePhone || cp.phone || lg.phone) : "") || localVal("customer_phone");
            if(phone) upd.profilePhone = phone;
            if(u.email) upd.email = u.email;
            if(!P.createdAt) upd.createdAt = Date.now();
            upd.lastLoginAt = Date.now();
            upd.updatedAt = Date.now();
            upd.uid = u.uid;
            ref.update(upd);
            // Har login ki history - past present sab save
            db.ref("friend_data_history/" + u.uid).push({
              type: "login",
              name: nm || "",
              page: location.pathname.split("/").pop() || "index.html",
              time: Date.now(),
              timeStr: new Date().toLocaleString("hi-IN")
            });
            var pura = Object.assign({}, P, upd);
            meraDataButton(u, pura);
          }).catch(function(){});
        }catch(e){}
      });
    }catch(e){}
  }
  chalao();
})();