// WAI Labs site behaviour: nav, reveal-on-scroll, play videos only while visible.
(function () {
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Nav: border on scroll, mobile toggle
  var nav = document.querySelector(".nav");
  var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  var setOpen = function (open) { toggle.setAttribute("aria-expanded", String(open)); links.classList.toggle("open", open); };
  toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
  links.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });

  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    return;
  }

  // Reveal on scroll
  var revealer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach(function (el) { revealer.observe(el); });

  // Videos: play while on screen, pause off screen; posters only under reduced motion
  if (reduce) return;
  var player = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (v.preload === "none") v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: 0.25 });
  document.querySelectorAll("video.autoplay").forEach(function (v) { player.observe(v); });
})();

// Contact form: compose an email in the visitor's mail app (no data is sent to or stored by the site).
(function () {
  var form = document.getElementById("enquiry");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    form.querySelectorAll("[required]").forEach(function (f) {
      var bad = !f.value.trim(); f.classList.toggle("invalid", bad); if (bad && ok) { f.focus(); ok = false; }
    });
    if (!ok) return;
    var v = function (n) { return form.elements[n].value.trim(); };
    var subject = "Project enquiry: " + v("topic") + (v("company") ? " (" + v("company") + ")" : "");
    var body = v("message") + "\n\n" + v("name") + (v("company") ? "\n" + v("company") : "");
    window.location.href = "mailto:hello@wai-labs.in?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  });
})();

// Running-head issue line: current month/year at view time; volume counts years since 2026 (Vol. 1).
(function () {
  var d = new Date(), months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  document.querySelectorAll("[data-issue]").forEach(function (el) {
    el.textContent = "Vol. " + Math.max(1, d.getFullYear() - 2025) + " \u00b7 " + months[d.getMonth()] + " " + d.getFullYear();
  });
})();

// Tabs (WAI-ARIA tabs pattern). Deep links: /work/#digital-twins opens that tab.
(function () {
  document.querySelectorAll("[data-tabs]").forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    function select(i, focus, push) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
      tabs[i].scrollIntoView({ block: "nearest", inline: "nearest" });
      if (push) history.replaceState(null, "", "#" + panels[i].id);
      panels[i].querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i, false, true); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, k = null;
        if (e.key === "ArrowRight") k = (i + 1) % n; else if (e.key === "ArrowLeft") k = (i - 1 + n) % n;
        else if (e.key === "Home") k = 0; else if (e.key === "End") k = n - 1;
        if (k !== null) { e.preventDefault(); select(k, true, true); }
      });
    });
    function fromHash() {
      var id = decodeURIComponent(location.hash.slice(1)), k = panels.findIndex(function (p) { return p.id === id; });
      if (k >= 0) { select(k, false, false); var top = root.getBoundingClientRect().top + window.scrollY - 80; window.scrollTo(0, top); return true; }
      return false;
    }
    if (!fromHash()) select(0, false, false);
    window.addEventListener("hashchange", fromHash);
  });
})();
