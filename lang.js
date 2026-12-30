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
    var langBtn = event.target.closest("[data-set-lang]");
    if (langBtn) {
      applyLang(langBtn.getAttribute("data-set-lang"));
      return;
    }

    var menuBtn = event.target.closest("[data-menu-toggle]");
    var header = document.querySelector(".site-header");
    if (menuBtn && header) {
      var open = header.classList.toggle("menu-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }

    if (header && header.classList.contains("menu-open")) {
      var clickedNavLink = event.target.closest(".nav-links a");
      var clickedOutside = !event.target.closest(".site-header");
      if (clickedNavLink || clickedOutside) {
        header.classList.remove("menu-open");
        var toggle = header.querySelector("[data-menu-toggle]");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      }
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    var header = document.querySelector(".site-header");
    if (!header || !header.classList.contains("menu-open")) return;
    header.classList.remove("menu-open");
    var toggle = header.querySelector("[data-menu-toggle]");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  });

  /* Center the middle camera phone in the mobile horizontal carousel and sync dots */
  function initShowcaseCarousel() {
    var scroller = document.querySelector(".hero-phones");
    var dots = document.querySelectorAll(".carousel-dots button");
    if (!scroller) return;

    var cols = Array.prototype.slice.call(scroller.querySelectorAll(".device-col"));
    if (!cols.length) return;

    function isCarouselMode() {
      return window.innerWidth <= 680 && scroller.scrollWidth > scroller.clientWidth + 8;
    }

    function setActiveDot(index) {
      dots.forEach(function (dot, i) {
        dot.classList.toggle("active", i === index);
        dot.setAttribute("aria-pressed", i === index ? "true" : "false");
      });
    }

    function scrollToCol(index, behavior) {
      var col = cols[index];
      if (!col) return;
      var target = col.offsetLeft - (scroller.clientWidth - col.offsetWidth) / 2;
      scroller.scrollTo({ left: Math.max(0, target), behavior: behavior || "smooth" });
      setActiveDot(index);
    }

    if (isCarouselMode()) {
      var defaultIndex = cols.findIndex(function (c) {
        return c.classList.contains("center-col");
      });
      if (defaultIndex < 0) defaultIndex = 0;
      setTimeout(function () {
        scrollToCol(defaultIndex, "auto");
      }, 0);
    }

    var rafId = 0;
    scroller.addEventListener("scroll", function () {
      if (!isCarouselMode()) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function () {
        var center = scroller.scrollLeft + scroller.clientWidth / 2;
        var bestIdx = 0;
        var bestDist = Infinity;
        cols.forEach(function (col, i) {
          var colCenter = col.offsetLeft + col.offsetWidth / 2;
          var dist = Math.abs(colCenter - center);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        });
        setActiveDot(bestIdx);
      });
    }, { passive: true });

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        scrollToCol(i, "smooth");
      });
    });

    var wasCarousel = isCarouselMode();
    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var nowCarousel = isCarouselMode();
        if (nowCarousel && !wasCarousel) {
          var defaultIndex = cols.findIndex(function (c) {
            return c.classList.contains("center-col");
          });
          scrollToCol(defaultIndex >= 0 ? defaultIndex : 0, "auto");
        }
        wasCarousel = nowCarousel;
      }, 120);
    }, { passive: true });
  }

  function initPromoFilm() {
    var video = document.getElementById("promo-video");
    var frame = document.getElementById("film-frame");
    var overlayBtn = document.getElementById("film-overlay-btn");
    var toggleBtn = document.getElementById("film-toggle-btn");
    var muteBtn = document.getElementById("film-mute-btn");
    var playIcon = document.getElementById("film-toggle-icon-play");
    var pauseIcon = document.getElementById("film-toggle-icon-pause");
    var labelEn = document.getElementById("film-toggle-label-en");
    var labelZh = document.getElementById("film-toggle-label-zh");
    var muteEn = document.getElementById("film-mute-label-en");
    var muteZh = document.getElementById("film-mute-label-zh");
    var chapters = Array.prototype.slice.call(document.querySelectorAll(".chapter-chip[data-seek]"));
    if (!video || !frame) return;

    function syncPlayState() {
      var playing = !video.paused && !video.ended;
      frame.classList.toggle("is-playing", playing);
      if (playing) {
        frame.classList.add("has-started");
        video.setAttribute("controls", "controls");
      } else if (video.ended) {
        frame.classList.remove("has-started");
        video.removeAttribute("controls");
      } else if (video.currentTime < 0.05) {
        video.removeAttribute("controls");
      }
      if (playIcon) playIcon.style.display = playing ? "none" : "block";
      if (pauseIcon) pauseIcon.style.display = playing ? "block" : "none";
      if (labelEn) labelEn.textContent = playing ? "Pause Film" : "Play Film";
      if (labelZh) labelZh.textContent = playing ? "暂停播放" : "播放宣传片";
    }

    function syncMuteState() {
      var muted = video.muted;
      if (muteBtn) muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
      if (muteEn) muteEn.textContent = muted ? "Muted" : "Sound On";
      if (muteZh) muteZh.textContent = muted ? "已静音" : "声音已开";
    }

    function syncChapters() {
      var t = video.currentTime || 0;
      var activeIdx = 0;
      chapters.forEach(function (chip, idx) {
        var seek = parseFloat(chip.getAttribute("data-seek") || "0");
        if (t + 0.15 >= seek) activeIdx = idx;
      });
      chapters.forEach(function (chip, idx) {
        chip.classList.toggle("active", idx === activeIdx);
      });
    }

    function safePlay() {
      var p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {});
      }
    }

    if (overlayBtn) {
      overlayBtn.addEventListener("click", function () {
        safePlay();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        if (video.paused || video.ended) {
          if (video.ended) video.currentTime = 0;
          safePlay();
        } else {
          video.pause();
        }
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener("click", function () {
        video.muted = !video.muted;
        syncMuteState();
      });
    }

    function seekAndPlay(seek) {
      function doSeek() {
        try {
          video.currentTime = seek;
        } catch (_) {}
        syncChapters();
        safePlay();
      }
      frame.classList.add("has-started");
      if (video.readyState >= 1) {
        doSeek();
      } else {
        video.addEventListener("loadedmetadata", function onMeta() {
          video.removeEventListener("loadedmetadata", onMeta);
          doSeek();
        });
        safePlay();
      }
    }

    chapters.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var seek = parseFloat(chip.getAttribute("data-seek") || "0");
        seekAndPlay(seek);
      });
    });

    video.addEventListener("play", syncPlayState);
    video.addEventListener("pause", syncPlayState);
    video.addEventListener("ended", syncPlayState);
    video.addEventListener("volumechange", syncMuteState);
    video.addEventListener("timeupdate", syncChapters);

    syncPlayState();
    syncMuteState();
    syncChapters();
  }

  function initAll() {
    initShowcaseCarousel();
    initPromoFilm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
