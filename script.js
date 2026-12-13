const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector("#site-nav");
if(toggle&&nav){toggle.addEventListener("click",()=>{const open=nav.classList.toggle("is-open");toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Menü schließen":"Menü öffnen")});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("is-open");toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","Menü öffnen")}))}
document.querySelectorAll("[data-external-placeholder]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();alert(`${a.dataset.externalPlaceholder}-Link noch nicht hinterlegt. Bitte die verifizierte Bestell-URL eintragen.`)}));

(function(){
  var sec=document.getElementById("wochenangebot"),list=document.getElementById("specials-list");
  if(!sec||!list||!window.fetch)return;
  var today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Vienna",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  var ALG={A:"glutenhaltiges Getreide",B:"Krebstiere",C:"Ei",D:"Fisch",E:"Erdnuss",F:"Soja",G:"Milch oder Laktose",H:"Schalenfrüchte",L:"Sellerie",M:"Senf",N:"Sesam",O:"Sulfite",P:"Lupinen",R:"Weichtiere"};
  var iso=/^\d{4}-\d{2}-\d{2}$/,short=function(d){return d.slice(8)+"."+d.slice(5,7)+"."};
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function card(s){
    var li=el("li","menu-item"),head=el("div","menu-item-head");
    head.appendChild(el("h4","dish-name",s.name));
    var codes=String(s.allergens||"").toUpperCase().split("").filter(function(c){return ALG[c]});
    if(codes.length){var a=el("span","allergens");a.title="Allergene: "+codes.map(function(c){return c+" = "+ALG[c]}).join(", ");a.appendChild(el("span","sr-only","Allergene: "));a.appendChild(document.createTextNode(codes.join(" ")));head.appendChild(a)}
    else if(s.noAllergens){head.appendChild(el("span","allergens allergens-none","Allergene: keine"))}
    var sp=Math.min(3,Math.max(0,Number(s.spicy)||0));
    if(sp){var t=el("span","tag tag-spicy","\uD83C\uDF36\uFE0F".repeat(sp));t.setAttribute("role","img");t.setAttribute("aria-label",["","leicht scharf","scharf","sehr scharf"][sp]);head.appendChild(t)}
    if(s.vegetarian){var v=el("span","tag tag-veg","\uD83C\uDF31");v.setAttribute("role","img");v.setAttribute("aria-label","vegetarisch");head.appendChild(v)}
    li.appendChild(head);
    if(s.description)li.appendChild(el("p","dish-desc",s.description));
    li.appendChild(el("p","dish-price")).appendChild(el("strong",null,s.price.toFixed(2).replace(".",",")+" \u20AC"));
    li.appendChild(el("p","dish-valid","Gültig "+short(s.validFrom)+"–"+short(s.validTo)));
    return li;
  }
  fetch("data/specials.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null}).then(function(d){
    if(!d||!Array.isArray(d.specials))return;
    var ok=d.specials.filter(function(s){return s&&typeof s.name==="string"&&s.name&&typeof s.price==="number"&&isFinite(s.price)&&iso.test(s.validFrom)&&iso.test(s.validTo)&&s.validFrom<=today&&today<=s.validTo});
    if(!ok.length)return;
    list.replaceChildren.apply(list,ok.map(card));
    sec.hidden=false;
  }).catch(function(){});
})();

// Fotos zu den Gerichten: nur die in data/photo-visibility.json freigegebenen (im TV-Backend einstellbar).
(function () {
  if (!window.fetch || !document.querySelector(".menu-item[data-id]")) return;
  var BASE = "assets/dishes/", LBL_OF = function (d, i) { return d.photos[i].label; };
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function get(u, nc) { return fetch(u, nc ? { cache: "no-cache" } : undefined).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  Promise.all([get("data/photos.json"), get("data/photo-visibility.json", true)]).then(function (r) {
    var cat = r[0], vis = r[1];
    if (!cat || !vis || !Array.isArray(cat.dishes) || !Array.isArray(vis.show)) return;
    var show = {}, byId = {}, dlg = null, cur = null, idx = 0, opener = null;
    vis.show.forEach(function (id) { show[id] = 1; });
    cat.dishes.forEach(function (d) { byId[d.id] = d; });
    var canDialog = typeof HTMLDialogElement === "function";
    function src(d, i) { return BASE + d.photos[i].file + ".webp"; }
    function render() {
      var d = cur, p = d.photos[idx], multi = d.photos.length > 1;
      dlg.querySelector("img").src = src(d, idx); dlg.querySelector("img").alt = d.name + (p.label ? " (" + p.label + ")" : "");
      dlg.querySelector(".lb-title").textContent = d.name;
      dlg.querySelector(".lb-sub").textContent = (p.label ? p.label + (multi ? " · " + (idx + 1) + "/" + d.photos.length : "") + " · " : "") + "Abbildung ähnlich, Serviervorschlag";
      dlg.querySelectorAll(".lb-nav").forEach(function (b) { b.hidden = !multi; });
      if (multi) { var n = (idx + 1) % d.photos.length, pre = new Image(); pre.src = src(d, n); }
    }
    function step(k) { if (cur.photos.length > 1) { idx = (idx + k + cur.photos.length) % cur.photos.length; render(); } }
    function build() {
      dlg = el("dialog", "lightbox"); dlg.setAttribute("aria-label", "Foto vergrößert");
      var fig = el("figure"), img = new Image(), cap = el("figcaption");
      cap.appendChild(el("strong", "lb-title")); cap.appendChild(el("span", "lb-sub"));
      fig.appendChild(img); fig.appendChild(cap);
      var close = el("button", "lb-close", "\u2715"); close.type = "button"; close.setAttribute("aria-label", "Schließen");
      var prev = el("button", "lb-nav lb-prev", "\u2039"), next = el("button", "lb-nav lb-next", "\u203A");
      prev.type = next.type = "button"; prev.setAttribute("aria-label", "Vorheriges Foto"); next.setAttribute("aria-label", "Nächstes Foto");
      close.onclick = function () { dlg.close(); }; prev.onclick = function () { step(-1); }; next.onclick = function () { step(1); };
      dlg.appendChild(close); dlg.appendChild(prev); dlg.appendChild(next); dlg.appendChild(fig);
      dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target === fig) dlg.close(); });
      dlg.addEventListener("close", function () { document.documentElement.classList.remove("lb-open"); if (opener) opener.focus(); });
      dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") step(-1); else if (e.key === "ArrowRight") step(1); });
      var x0 = null; dlg.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      dlg.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });
      document.body.appendChild(dlg);
    }
    function open(d, btn) {
      if (!canDialog) { window.open(src(d, 0), "_blank", "noopener"); return; }
      if (!dlg) build();
      cur = d; idx = 0; opener = btn; render(); document.documentElement.classList.add("lb-open"); dlg.showModal();
    }
    document.querySelectorAll(".menu-item[data-id]").forEach(function (li) {
      var d = byId[li.getAttribute("data-id")];
      if (!d || !show[d.id] || !d.photos || !d.photos.length) return;
      var btn = el("button", "dish-photo"); btn.type = "button"; btn.setAttribute("aria-label", d.name + ": Foto vergrößern");
      var img = new Image(); img.src = src(d, 0); img.alt = d.name; img.width = cat.width; img.height = cat.height; img.loading = "lazy"; img.decoding = "async";
      btn.appendChild(img);
      if (d.photos.length > 1) btn.appendChild(el("span", "photo-count", d.photos.length + " Fotos"));
      btn.addEventListener("click", function () { open(d, btn); });
      li.classList.add("has-photo"); li.insertBefore(btn, li.firstChild);
    });
  });
})();

// Scroll-Buttons: nach oben / nach unten
(function () {
  var up = document.getElementById("to-top"), down = document.getElementById("to-bottom");
  if (!up || !down) return;
  var root = document.documentElement;
  function behavior() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"; }
  function update() {
    var y = window.pageYOffset, max = root.scrollHeight - window.innerHeight;
    up.hidden = y < 400; down.hidden = max - y < 120;
  }
  up.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: behavior() }); });
  down.addEventListener("click", function () { window.scrollTo({ top: root.scrollHeight, behavior: behavior() }); });
  window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update); update();
})();
