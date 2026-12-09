/* =====================================================================
   ILLUMINATI — Order of the Light
   Shared behaviour: theme, nav, reveals, slider, filters, FAQ, form.
   No dependencies. Everything is feature-guarded per page.
   ===================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------
     Theme: obsidian <-> ivory, persisted, system-aware on first visit
     ------------------------------------------------------------------ */
  var root = document.documentElement;
  var themeToggle = $("#themeToggle");

  function currentTheme() {
    return root.getAttribute("data-theme") === "ivory" ? "ivory" : "obsidian";
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", theme === "ivory" ? "true" : "false");
      themeToggle.setAttribute("aria-label", theme === "ivory" ? "Switch to obsidian theme" : "Switch to ivory theme");
      themeToggle.setAttribute("title", theme === "ivory" ? "Obsidian theme" : "Ivory theme");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "ivory" ? "#f5efe4" : "#04050a");
    if (persist) { try { localStorage.setItem("illum-theme", theme); } catch (e) {} }
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(currentTheme() === "ivory" ? "obsidian" : "ivory", true);
    });
  }
  applyTheme(currentTheme(), false);

  /* ------------------------------------------------------------------
     Header: stuck state + scroll progress
     ------------------------------------------------------------------ */
  var header = $("#siteHeader");
  var progressBar = $("#progressBar");
  var rafScroll = false;

  function onScroll() {
    if (rafScroll) return;
    rafScroll = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("is-stuck", y > 24);
      if (progressBar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progressBar.style.width = (max > 0 ? Math.min(y / max, 1) * 100 : 0) + "%";
      }
      rafScroll = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------
     Active page marker
     ------------------------------------------------------------------ */
  var page = location.pathname.split("/").pop() || "index.html";
  $$(".nav-list > li > a, .site-nav .menu a").forEach(function (a) {
    var href = a.getAttribute("href") || "";
    if (!href || href.indexOf("#") !== -1) return;
    if (href === page) a.setAttribute("aria-current", "page");
  });
  var activeMenu = { "beliefs.html": "menu-doctrine", "archive.html": "menu-archive" }[page];
  if (activeMenu) {
    var trigger = $(".menu-trigger[aria-controls='" + activeMenu + "']");
    if (trigger) trigger.setAttribute("data-active", "true");
  }

  /* ------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------ */
  var nav = $("#siteNav");
  var navToggle = $("#navToggle");

  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("nav-open", open);
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      setNav(navToggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && window.innerWidth <= 900) setNav(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) setNav(false);
    });
  }

  /* ------------------------------------------------------------------
     Dropdown menus
     ------------------------------------------------------------------ */
  var triggers = $$(".menu-trigger");

  function closeMenus(except) {
    triggers.forEach(function (t) {
      if (t === except) return;
      t.setAttribute("aria-expanded", "false");
      var menu = document.getElementById(t.getAttribute("aria-controls"));
      if (menu) menu.classList.remove("is-open");
    });
  }

  triggers.forEach(function (trigger) {
    var menu = document.getElementById(trigger.getAttribute("aria-controls"));
    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = trigger.getAttribute("aria-expanded") === "true";
      closeMenus(trigger);
      trigger.setAttribute("aria-expanded", String(!open));
      if (menu) menu.classList.toggle("is-open", !open);
    });
    trigger.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        trigger.setAttribute("aria-expanded", "false");
        if (menu) menu.classList.remove("is-open");
        trigger.focus();
      }
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".has-menu")) closeMenus();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeMenus();
    if (nav && nav.classList.contains("is-open")) {
      setNav(false);
      if (navToggle) navToggle.focus();
    }
  });

  /* ------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------ */
  var revealables = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ------------------------------------------------------------------
     Animated counters
     ------------------------------------------------------------------ */
  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    if (isNaN(target)) return;
    if (reduceMotion) { el.textContent = target.toFixed(decimals); return; }

    var duration = 1600;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(step);
  }

  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        co.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ------------------------------------------------------------------
     Testimonial slider
     ------------------------------------------------------------------ */
  var slider = $("#slider");
  var track = $("#sliderTrack");

  if (slider && track) {
    var slides = $$(".slide", track);
    var dotsWrap = $("#sliderDots");
    var prevBtn = $("#prevSlide");
    var nextBtn = $("#nextSlide");
    var index = 0, timer = null, paused = false;

    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
      dot.setAttribute("aria-label", "Account " + (i + 1) + " of " + slides.length);
      dot.addEventListener("click", function () { go(i, true); });
      dotsWrap.appendChild(dot);
    });
    var dots = $$("button", dotsWrap);

    function go(next, user) {
      index = (next + slides.length) % slides.length;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dots.forEach(function (d, i) { d.setAttribute("aria-selected", i === index ? "true" : "false"); });
      slides.forEach(function (s, i) { s.setAttribute("aria-hidden", i === index ? "false" : "true"); });
      if (user) restart();
    }
    function restart() {
      if (reduceMotion) return;
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        if (!paused && !document.hidden) go(index + 1, false);
      }, 7000);
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { go(index - 1, true); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(index + 1, true); });
    slider.addEventListener("mouseenter", function () { paused = true; });
    slider.addEventListener("mouseleave", function () { paused = false; });
    slider.addEventListener("focusin", function () { paused = true; });
    slider.addEventListener("focusout", function () { paused = false; });
    slider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, true); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, true); }
    });

    var touchX = null;
    slider.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 46) go(index + (dx < 0 ? 1 : -1), true);
      touchX = null;
    }, { passive: true });

    go(0, false);
    restart();
  }

  /* ------------------------------------------------------------------
     Archive filters
     ------------------------------------------------------------------ */
  var filterBar = $("#filters");
  if (filterBar) {
    var filterButtons = $$("button", filterBar);
    var entries = $$("[data-tag]");

    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var filter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      entries.forEach(function (item) {
        var show = filter === "all" || item.getAttribute("data-tag") === filter;
        item.hidden = !show;
      });
      var count = $("[data-filter-count]");
      if (count) count.textContent = String(entries.filter(function (i) { return !i.hidden; }).length);
    });
  }

  /* ------------------------------------------------------------------
     FAQ accordion
     ------------------------------------------------------------------ */
  $$(".faq__q").forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    panel.style.height = btn.getAttribute("aria-expanded") === "true" ? panel.scrollHeight + "px" : "0px";

    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      $$(".faq__q").forEach(function (other) {
        if (other === btn) return;
        other.setAttribute("aria-expanded", "false");
        var p = document.getElementById(other.getAttribute("aria-controls"));
        if (p) p.style.height = "0px";
      });
      btn.setAttribute("aria-expanded", String(!open));
      panel.style.height = open ? "0px" : panel.scrollHeight + "px";
    });
  });

  /* ------------------------------------------------------------------
     Petition: validation + Google Apps Script hook (zero-cost backend)
     ------------------------------------------------------------------ */
  var form = $("#petitionForm");
  if (form) {
    // 1) Create a Google Apps Script web app (see docs/GOOGLE_APPS_SCRIPT.md)
    // 2) Paste its "Web app URL" below, or set data-endpoint on the <form>.
    // Leave both empty to keep safe demo mode (nothing is sent).
    var GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzxxSj70W1dLqAQWg0TvqNiX5b4qs7Xtt5TtoLaz30pJTTt8tEO0jl-QdZfoHfYCDO9/exec"; // e.g. "https://script.google.com/macros/s/XXXX/exec"

    var nameEl = $("#name"), emailEl = $("#email"), consentEl = $("#consent");
    var success = $("#formSuccess"), status = $("#formStatus"), resetBtn = $("#resetForm");
    var submitBtn = form.querySelector("button[type='submit']");

    function endpoint() {
      return (form.getAttribute("data-endpoint") || GOOGLE_SCRIPT_URL || "https://script.google.com/macros/s/AKfycbzxxSj70W1dLqAQWg0TvqNiX5b4qs7Xtt5TtoLaz30pJTTt8tEO0jl-QdZfoHfYCDO9/exec").trim();
    }

    function setError(input, errorEl, message) {
      if (!input || !errorEl) return;
      errorEl.textContent = message || "";
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
    function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

    [nameEl, emailEl].forEach(function (input) {
      if (!input) return;
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") setError(input, document.getElementById(input.id + "Error"), "");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      var name = nameEl.value.trim(), email = emailEl.value.trim();

      if (name.length < 2) { setError(nameEl, $("#nameError"), "Please give a name of at least two characters."); ok = false; }
      else setError(nameEl, $("#nameError"), "");

      if (!validEmail(email)) { setError(emailEl, $("#emailError"), "That address does not look reachable."); ok = false; }
      else setError(emailEl, $("#emailError"), "");

      if (!consentEl.checked) { setError(consentEl, $("#consentError"), "Please acknowledge the demonstration terms."); ok = false; }
      else setError(consentEl, $("#consentError"), "");

      if (!ok) {
        status.textContent = "Check the highlighted fields.";
        status.className = "form__status is-error";
        var firstInvalid = $("[aria-invalid='true']", form);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var url = endpoint();
      var payload = {
        name: name,
        email: email,
        intent: ($("#intent") ? $("#intent").value.trim() : ""),
        consent: true,
        submittedAt: new Date().toISOString(),
        page: location.href
      };

      // No endpoint configured: safe demo mode (confirm locally, send nothing).
      if (!url) {
        try { localStorage.setItem("illum-last-petition", JSON.stringify({ name: name, email: email, at: payload.submittedAt })); } catch (err) {}
        seal("Demo mode: no endpoint is configured yet, so nothing was sent. Add your Google Apps Script URL to enable real submissions (see docs/GOOGLE_APPS_SCRIPT.md).");
        return;
      }

      submitBtn.disabled = true;
      status.className = "form__status";
      status.textContent = "Sealing your petition...";

      // text/plain + no-cors avoids the CORS preflight that Apps Script web apps reject.
      fetch(url, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      })
        .then(function () {
          seal("Signal received. Your petition was added to the membership ledger.");
        })
        .catch(function () {
          // Fallback: classic hidden-iframe form post (works where fetch is blocked).
          try {
            postViaIframe(url, payload);
            seal("Signal received. Your petition was added to the membership ledger.");
          } catch (e2) {
            submitBtn.disabled = false;
            status.className = "form__status is-error";
            status.textContent = "Could not reach the submission endpoint. Check your Google Script URL and deployment.";
          }
        });

      function postViaIframe(action, data) {
        var iframeName = "petition-sink";
        var iframe = document.querySelector("iframe[name='" + iframeName + "']");
        if (!iframe) {
          iframe = document.createElement("iframe");
          iframe.name = iframeName;
          iframe.style.display = "none";
          document.body.appendChild(iframe);
        }
        var f = document.createElement("form");
        f.method = "POST";
        f.action = action;
        f.target = iframeName;
        f.style.display = "none";
        Object.keys(data).forEach(function (k) {
          var input = document.createElement("input");
          input.type = "hidden";
          input.name = k;
          input.value = typeof data[k] === "string" ? data[k] : JSON.stringify(data[k]);
          f.appendChild(input);
        });
        document.body.appendChild(f);
        f.submit();
        document.body.removeChild(f);
      }

      function seal(note) {
        form.hidden = true;
        status.textContent = "";
        status.className = "form__status";
        if (success) {
          success.hidden = false;
          var p = success.querySelector("[data-seal-note]");
          if (p) p.textContent = note;
          var h = success.querySelector("h3");
          if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
        }
        submitBtn.disabled = false;
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        form.hidden = false;
        if (success) success.hidden = true;
        status.textContent = "";
        status.className = "form__status";
        $$("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
        nameEl.focus();
      });
    }
  }

  /* ------------------------------------------------------------------
     Petition count (optional, static-hosted)
     ------------------------------------------------------------------ */
  // No built-in count API in the static build. Fill #petitionCount from your
  // own endpoint if you add one (see docs/GOOGLE_APPS_SCRIPT.md).

  /* ------------------------------------------------------------------
     Hero parallax
     ------------------------------------------------------------------ */
  var mark = $("#heroMark");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (mark && finePointer && !reduceMotion) {
    var mx = 0, my = 0, tx = 0, ty = 0, ticking = false;

    window.addEventListener("mousemove", function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!ticking) { ticking = true; requestAnimationFrame(loop); }
    }, { passive: true });

    function loop() {
      tx += (mx * 14 - tx) * 0.06;
      ty += (my * 14 - ty) * 0.06;
      mark.style.transform = "translate3d(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px,0)";
      if (Math.abs(mx * 14 - tx) > 0.05 || Math.abs(my * 14 - ty) > 0.05) requestAnimationFrame(loop);
      else ticking = false;
    }
  }

  /* ------------------------------------------------------------------
     Ambient particle field (theme-aware)
     ------------------------------------------------------------------ */
  var canvas = $("#field");

  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var particles = [], w = 0, h = 0, running = true, lastTheme = null;

    function palette() {
      var light = root.getAttribute("data-theme") === "ivory";
      return light
        ? { gold: "138, 103, 41", cool: "83, 96, 104" }
        : { gold: "226, 186, 110", cool: "150, 190, 200" };
    }
    var pal = palette();

    function size() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      var count = Math.min(Math.round((w * h) / 24000), 100);
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w, y: Math.random() * h,
          r: Math.random() * 1.5 + 0.25,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -(Math.random() * 0.2 + 0.04),
          a: Math.random() * 0.45 + 0.1,
          tw: Math.random() * Math.PI * 2,
          tws: Math.random() * 0.015 + 0.004,
          gold: Math.random() > 0.5
        });
      }
    }

    function draw() {
      if (!running) return;
      var theme = root.getAttribute("data-theme");
      if (theme !== lastTheme) { pal = palette(); lastTheme = theme; }

      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy; p.tw += p.tws;
        if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;

        var alpha = p.a * (0.55 + 0.45 * Math.sin(p.tw));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? "rgba(" + pal.gold + "," + alpha.toFixed(3) + ")"
          : "rgba(" + pal.cool + "," + (alpha * 0.7).toFixed(3) + ")";
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    size();
    window.addEventListener("resize", size, { passive: true });
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) requestAnimationFrame(draw);
    });
    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------
     Footer year
     ------------------------------------------------------------------ */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------
     Hero eye tracking: the iris follows the pointer near the emblem
     ------------------------------------------------------------------ */
  var heroEye = $("#heroEye");
  var heroEmblem = $("#heroEmblem");
  var eyeFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (heroEye && heroEmblem && eyeFinePointer && !reduceMotion) {
    var eyeMax = 6.4;
    var eye = { x: 0, y: 0, px: -9999, py: -9999, active: false, queued: false };

    function eyeTick() {
      eye.queued = false;
      var rect = heroEmblem.getBoundingClientRect();
      if (!rect.width) return;

      var cx = rect.left + rect.width * 0.5;
      var cy = rect.top + rect.height * 0.52;
      var radius = rect.width * 1.15;
      var dx = eye.px - cx;
      var dy = eye.py - cy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var targetX = 0, targetY = 0;

      if (eye.active && dist < radius && dist > 0.5) {
        var pull = Math.min(dist / (rect.width * 0.6), 1);
        targetX = (dx / dist) * pull * eyeMax;
        targetY = (dy / dist) * pull * eyeMax;
      }

      eye.x += (targetX - eye.x) * 0.18;
      eye.y += (targetY - eye.y) * 0.18;
      heroEye.setAttribute("transform", "translate(" + eye.x.toFixed(2) + " " + eye.y.toFixed(2) + ")");
      heroEmblem.classList.toggle("is-looking", eye.active && dist < radius);

      if (Math.abs(targetX - eye.x) + Math.abs(targetY - eye.y) > 0.04) eyeSchedule();
    }

    function eyeSchedule() {
      if (eye.queued) return;
      eye.queued = true;
      requestAnimationFrame(eyeTick);
    }

    window.addEventListener("pointermove", function (e) {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      eye.px = e.clientX;
      eye.py = e.clientY;
      eye.active = true;
      eyeSchedule();
    }, { passive: true });

    document.addEventListener("pointerleave", function () {
      eye.active = false;
      eyeSchedule();
    });

    window.addEventListener("scroll", eyeSchedule, { passive: true });
    window.addEventListener("resize", eyeSchedule, { passive: true });
  }

  /* ------------------------------------------------------------------
     YouTube transmission: paste a link, embed on demand
     ------------------------------------------------------------------ */
  var ytForm = $("#ytForm");

  if (ytForm) {
    var ytInput = $("#ytUrl"), ytFrame = $("#ytFrame"), ytStage = $("#ytStage");
    var ytError = $("#ytError"), ytLabel = $("#ytLabel"), ytClear = $("#ytClear");
    var ytPattern = /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;

    function youtubeId(value) {
      var raw = String(value || "").trim();
      var match = raw.match(ytPattern);
      if (match) return match[1];
      return /^[A-Za-z0-9_-]{11}$/.test(raw) ? raw : null;
    }

    function showVideo(id, remember) {
      ytFrame.src = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&modestbranding=1";
      ytStage.hidden = false;
      ytInput.removeAttribute("aria-invalid");
      ytError.textContent = "";
      if (ytLabel) ytLabel.textContent = "Now showing · " + id;
      if (remember) { try { localStorage.setItem("illum-yt", id); } catch (err) {} }
    }

    ytForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var id = youtubeId(ytInput.value);
      if (!id) {
        ytInput.setAttribute("aria-invalid", "true");
        ytError.textContent = "That does not look like a YouTube link. Try a youtu.be or youtube.com/watch URL.";
        ytInput.focus();
        return;
      }
      showVideo(id, true);
    });

    ytInput.addEventListener("input", function () {
      if (ytInput.getAttribute("aria-invalid") === "true") {
        ytInput.removeAttribute("aria-invalid");
        ytError.textContent = "";
      }
    });

    if (ytClear) {
      ytClear.addEventListener("click", function () {
        ytFrame.removeAttribute("src");
        ytStage.hidden = true;
        ytInput.value = "";
        if (ytLabel) ytLabel.textContent = "Ready";
        try { localStorage.removeItem("illum-yt"); } catch (err) {}
        ytInput.focus();
      });
    }

    try {
      var savedVideo = localStorage.getItem("illum-yt");
      if (savedVideo && /^[A-Za-z0-9_-]{11}$/.test(savedVideo)) {
        ytInput.value = "https://youtu.be/" + savedVideo;
        showVideo(savedVideo, false);
      }
    } catch (err) {}
  }

})();
