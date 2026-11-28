/* ============================================================
   VIEW COUNTS (shorts and longform)

   Numbers come from views-data.json, which a GitHub Action
   refreshes every few hours. No API key lives on the website,
   so there is nothing secret in your public files.

   You can also type a count by hand below, like "3.8M".
   A number typed here always wins over the automatic one.
   ============================================================ */
var MANUAL_VIEWS = {
  "hiKMn2zfEFA": "",
  "2lVkqseoLQs": "",
  "-hMCpVlxNFc": "",
  "sIEMs2KGF84": "",
  "KJZdlSHFOkg": "",
  "Ngb9JqwMZIQ": "",
  "2viQc4sjkro": "",
  "Qk2QBPuriD0": "",
  "ADNbYD4lUkk": "",
  "TMt3pJsGGGA": ""
};
/* ============================================================ */

(function(){
  var counts = {};

  function fmt(n){
    n = Number(n);
    if (!isFinite(n) || n < 0) return "";
    if (n >= 1e9) return (Math.floor(n / 1e8) / 10) + "B";
    if (n >= 1e6) return (Math.floor(n / 1e5) / 10) + "M";
    if (n >= 1e3) return (Math.floor(n / 1e2) / 10) + "K";
    return String(n);
  }

  function apply(){
    document.querySelectorAll("[data-views-id]").forEach(function(el){
      var id = el.getAttribute("data-views-id");
      var val = MANUAL_VIEWS[id] || (counts[id] ? fmt(counts[id]) : "");
      if (val){
        el.textContent = val + (el.getAttribute("data-suffix") || "");
      }
    });
  }
  window.refreshViewPills = apply;

  /* ---------- total views counter (hero) ---------- */
  function parseManual(s){
    var m = /^\s*(\d[\d,]*\.?\d*)\s*([kmb])?/i.exec(String(s));
    if (!m) return 0;
    var n = parseFloat(m[1].replace(/,/g, ""));
    var mult = { k: 1e3, m: 1e6, b: 1e9 }[(m[2] || "").toLowerCase()] || 1;
    return n * mult;
  }

  function totalViews(){
    var ids = {};
    Object.keys(counts).forEach(function(id){ ids[id] = true; });
    Object.keys(MANUAL_VIEWS).forEach(function(id){ if (MANUAL_VIEWS[id]) ids[id] = true; });
    var sum = 0;
    Object.keys(ids).forEach(function(id){
      var v = MANUAL_VIEWS[id] ? parseManual(MANUAL_VIEWS[id]) : Number(counts[id]);
      if (isFinite(v) && v > 0) sum += v;
    });
    return sum;
  }

  var counted = false;
  function runCounter(){
    if (counted) return;
    var box = document.querySelector("[data-total-views]");
    if (!box) return;
    // rounded DOWN to the nearest 100, so the "+" is always true
    var target = Math.floor(totalViews() / 100) * 100;
    if (target <= 0) return;
    counted = true;

    var num = box.querySelector(".total-num");
    box.classList.add("show");

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce){
      num.textContent = target.toLocaleString("en-US");
      return;
    }

    var start = null, duration = 2200;
    num.textContent = "0";
    function step(ts){
      if (start === null) start = ts;
      var t = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      var v = Math.floor((target * eased) / 100) * 100;
      num.textContent = (t < 1 ? v : target).toLocaleString("en-US");
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function init(){
    apply();
    fetch("/views-data.json", { cache: "no-cache" })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(data){
        if (data && data.views){
          counts = data.views;
          apply();
        }
      })
      .catch(function(){})
      .then(runCounter);
  }

  if (document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
