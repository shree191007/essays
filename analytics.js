// Cloudflare Web Analytics: cookieless hit counter, runs for every reader. It doesn't count #/ routes separately.
(function () {
  var TOKEN = "2a54dd1035314480bd1f060999c8a741"; // The token in Cloudflare's JS snippet. Empty = off.
  if (!TOKEN) return;
  var s = document.createElement("script");
  s.type = "module";
  s.src = "https://static.cloudflareinsights.com/beacon.min.js";
  s.setAttribute("data-cf-beacon", JSON.stringify({ token: TOKEN }));
  document.head.appendChild(s);
})();

// Microsoft Clarity (clicks, scroll depth, heatmaps, session replays), loaded only after the reader accepts.
(function () {
  var CLARITY_ID = "zzg58abreb"; // Clarity > Settings > Overview > Project ID. Empty = analytics and banner are off.
  var KEY = "analytics-consent";
  if (!CLARITY_ID) return;

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function start() {
    if (window.clarity) return;
    window.clarity = function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.clarity.ms/tag/" + CLARITY_ID;
    document.head.appendChild(s);
  }

  // Withdraws consent: tells Clarity, removes its cookies, and reloads so recording stops.
  function stop() {
    if (!window.clarity) return;
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
    window.clarity("consent", false);
    ["_clck", "_clsk"].forEach(function (n) { document.cookie = n + "=; Max-Age=0; path=/"; });
    setTimeout(function () { location.reload(); }, 300);
  }

  var style = document.createElement("style");
  style.textContent =
    ".consent{box-sizing:border-box;width:calc(100% - 32px);max-width:460px;padding:28px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;font:14px/1.7 var(--mono)}" +
    ".consent::backdrop{background:rgba(0,0,0,.65);backdrop-filter:blur(8px)}" +
    ".consent p{margin:0 0 20px}.consent div{display:flex;flex-direction:column;align-items:center;gap:14px}" +
    ".consent button,.consent-open{font:12px var(--mono);letter-spacing:.12em;text-transform:uppercase;background:none;border:1px solid var(--line);border-radius:999px;padding:12px 16px;color:var(--ink);cursor:pointer}" +
        ".consent button[data-v=granted]{width:100%;padding:18px;font-size:16px;background:var(--ember);border-color:var(--ember);color:#fff;font-weight:700;box-shadow:0 0 32px var(--ember)}" +
    ".consent button[data-v=granted]:hover{filter:brightness(1.15)}" +
    ".consent button[data-v=denied]{padding:6px 12px;font-size:11px;color:var(--muted)}" +
    ".consent button[data-v=denied]:hover,.consent-open:hover{color:var(--ember);border-color:var(--ember)}" +
    ".consent-open{margin-top:20px;color:var(--muted)}";
  document.head.appendChild(style);

  var box;
  function ask() {
    if (box) return;
    box = document.createElement("dialog");
    box.className = "consent";
    box.setAttribute("aria-label", "Cookie consent");
    box.innerHTML =
      '<p>May this site use analytics cookies? Microsoft Clarity would record clicks, scrolling and a replay of your visit, to show how the essays are read. ' +
      '<a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener">Microsoft privacy</a></p>' +
      '<div><button type="button" data-v="granted">Accept</button><button type="button" data-v="denied">Decline</button></div>';
    box.addEventListener("click", function (e) {
      var v = e.target.getAttribute("data-v");
      if (!v) return;
      save(v);
      var d = box;
      box = null;
      d.close();
      d.remove();
      if (v === "granted") start(); else stop();
    });
    // Stays up until the reader picks one: Escape doesn't dismiss it.
    box.addEventListener("cancel", function (e) { e.preventDefault(); });
    box.addEventListener("close", function () { if (box) box.showModal(); });
    document.body.appendChild(box);
    box.showModal();
    box.querySelector("[data-v=granted]").focus();
  }

  var open = document.createElement("button");
  open.type = "button";
  open.className = "consent-open";
  open.textContent = "Cookie settings";
  open.onclick = ask;
  (document.querySelector(".foot") || document.body).appendChild(open);

  if (read() === "granted") start();
  else if (read() !== "denied") ask();
})();
