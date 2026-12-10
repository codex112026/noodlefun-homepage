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
