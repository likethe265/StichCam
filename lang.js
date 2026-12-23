(function () {
  var STORAGE_KEY = "stichcam_site_lang";

  function applyLang(lang) {
    var normalized = lang === "zh" ? "zh" : "en";
    document.documentElement.setAttribute("data-lang", normalized);
    document.documentElement.setAttribute("lang", normalized === "zh" ? "zh-CN" : "en");
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      var active = btn.getAttribute("data-set-lang") === normalized;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch (_) {}
  }

  var initial = "en";
  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh" || saved === "en") initial = saved;
  } catch (_) {}

  applyLang(initial);

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-set-lang]");
    if (!btn) return;
    applyLang(btn.getAttribute("data-set-lang"));
  });
})();
