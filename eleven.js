(function () {
  var SHEET = "https://google.com";
  var PASS = "eleven2026";
  var INSTA = "01001457107 — ريم";

  var st = document.createElement("style");
  st.textContent =
    "@keyframes elvUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}" +
    "section,header{animation:elvUp .8s cubic-bezier(.16,1,.3,1) both}" +
    "img{transition:transform .45s ease}img:hover{transform:scale(1.03)}" +
    "#elvOwn{display:none;min-height:100vh;padding:42px 5vw;background:#070709;color:#f5f5f5}" +
    "body.is-own #elvOwn{display:block}" +
    "body.is-own>*:not(#elvOwn){display:none!important}" +
    ".ob{max-width:780px;margin:auto;background:#111216;border:1px solid #2e323b;padding:22px;border-radius:10px}" +
    ".ob input,.ob select,.ob textarea{width:100%;margin:6px 0;padding:10px;background:#181a20;color:#fff;border:1px solid #3c414d;font:inherit}" +
    ".ob button,.ob a.bt{background:#fff;color:#070709;border:0;padding:9px 16px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block}" +
    ".or{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #272b33}";
  document.head.appendChild(st);

  document.querySelectorAll("p,span,div").forEach(function (el) {
    if (el.children.length === 0 && /crafted accessories/i.test(el.textContent)) {
      el.textContent = el.textContent.replace(/,?\s*and crafted accessories/i, "");
    }
  });

  function postCfg(key, val, msgEl) {
    if (msgEl) msgEl.textContent = "Saving...";
    fetch(SHEET, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "saveConfig", key: key, val: val })
    }).then(function () { if (msgEl) msgEl.textContent = "Saved!"; });
  }

  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || f.closest("#elvOwn")) return;
    var vals = Array.prototype.map.call(f.querySelectorAll("input,textarea,select"), function (i) {
      return (i.placeholder || i.name || i.id || "field") + ": " + i.value;
    }).join(" | ");
    var mail = (f.querySelector("input[type='email']") || {}).value || "";
    var name = (f.querySelector("input[type='text'],input:not([type])") || {}).value || "Customer";
    var tel = (f.querySelector("input[type='tel']") || {}).value || "";
    var tot = (document.body.innerText.match(/Total[:\s]*([^\n]+)/i) || ["", ""])[1];
    fetch(SHEET + "?action=add&name=" + encodeURIComponent(name) +
      "&phone=" + encodeURIComponent(tel) +
      "&email=" + encodeURIComponent(mail) +
      "&product=ELEVEN+Order&details=" + encodeURIComponent(vals) +
      "&total=" + encodeURIComponent(tot));
  }, true);

  var own = document.createElement("div");
  own.id = "elvOwn";
  own.innerHTML =
    "<div class='ob' id='oLog' style='max-width:380px'>" +
      "<h2>ELEVEN Owner</h2><input id='oPw' type='password' placeholder='Password'>" +
      "<button id='oGo' type='button'>Enter</button><p id='oErr'></p></div>" +
    "<div class='ob' id='oPan' style='display:none'>" +
      "<div class='or'><h2>Dashboard</h2><a class='bt' href='#'>Store</a></div>" +
      "<h3>Add / Remove Product</h3>" +
      "<input id='pN' placeholder='Name'><input id='pP' type='number' placeholder='Price (EGP)'>" +
      "<select id='pC'><option value='wallets'>Wallets</option><option value='cards'>Card Holders</option></select>" +
      "<input id='pF' type='file' accept='image/*'><button id='pAdd' type='button'>+ Add Product</button>" +
      "<div id='pList'></div>" +
      "<h3>Policy</h3><textarea id='oPol' rows='4'></textarea><button id='sPol' type='button'>Save Policy</button>" +
      "<h3>InstaPay / Wallet</h3><input id='oIns' value='" + INSTA + "'><button id='sIns' type='button'>Save InstaPay</button>" +
      "<p id='oMsg'></p><h3>Orders</h3><div id='oOrd'></div></div>";
  document.body.appendChild(own);

  var imgData = "", items = [], msg = document.getElementById("oMsg");
  function drawItems() {
    var box = document.getElementById("pList");
    box.innerHTML = "";
    items.forEach(function (it, i) {
      var r = document.createElement("div");
      r.className = "or";
      r.innerHTML = "<span>" + it.n + " — " + it.p + " EGP (" + it.c + ")</span>";
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = "Remove";
      b.onclick = function () { items.splice(i, 1); drawItems(); postCfg("catalog", JSON.stringify(items), msg); };
      r.appendChild(b);
      box.appendChild(r);
    });
  }
  document.getElementById("pF").onchange = function (ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var u = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      var s = Math.min(1, 320 / im.width), cv = document.createElement("canvas");
      cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
      imgData = cv.toDataURL("image/jpeg", 0.62);
      msg.textContent = "Photo ready!"; URL.revokeObjectURL(u);
    };
    im.src = u;
  };
  document.getElementById("pAdd").onclick = function () {
    var n = document.getElementById("pN").value.trim(), p = Number(document.getElementById("pP").value || 0);
    if (!n || !p) return;
    items.push({ n: n, p: p, c: document.getElementById("pC").value, img: imgData });
    imgData = ""; document.getElementById("pN").value = ""; document.getElementById("pP").value = "";
    drawItems(); postCfg("catalog", JSON.stringify(items), msg);
  };
  document.getElementById("sPol").onclick = function () { postCfg("policy", document.getElementById("oPol").value.trim(), msg); };
  document.getElementById("sIns").onclick = function () { postCfg("instapay", document.getElementById("oIns").value.trim(), msg); };

  function loadAll() {
    fetch(SHEET + "?action=getConfig").then(function (r) { return r.json(); }).then(function (c) {
      if (c.catalog) { try { items = JSON.parse(c.catalog); drawItems(); } catch (e) {} }
      if (c.policy) document.getElementById("oPol").value = c.policy;
      if (c.instapay) document.getElementById("oIns").value = c.instapay;
    });
    fetch(SHEET).then(function (r) { return r.json(); }).then(function (rows) {
      var o = document.getElementById("oOrd");
      o.innerHTML = rows.length ? "" : "No orders yet.";
      rows.slice().reverse().forEach(function (r) {
        var d = document.createElement("div");
        d.className = "or";
        d.textContent = (r.Name || "") + " | " + (r.Phone || "") + " | " + (r.Total || "") + " | " + (r.Details || "");
        o.appendChild(d);
      });
    });
  }
  document.getElementById("oGo").onclick = function () {
    if (document.getElementById("oPw").value === PASS) {
      document.getElementById("oLog").style.display = "none";
      document.getElementById("oPan").style.display = "block";
      loadAll();
    } else { document.getElementById("oErr").textContent = "Wrong password."; }
  };
  function sync() { document.body.classList.toggle("is-own", location.hash === "#owner"); }
  window.addEventListener("hashchange", sync); sync();
})();
