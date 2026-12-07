/* ==========================================================================
   Shared script for every page.
   It builds the nav and footer, wires up the theme switch, fills each page
   from the content in data.js, and runs the cursor effects and the project
   details dialog. The page it is on is read from the data-page attribute
   on <body>.
   ========================================================================== */
(function () {
  "use strict";

  var S = window.SITE;
  var page = document.body.getAttribute("data-page");
  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  var openProject = null; // set on pages that show projects

  /* ---------- small helpers ---------- */
  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  }
  function put(parent, child) {
    parent.appendChild(child);
    return child;
  }
  function link(text, href, cls, external) {
    var a = h("a", cls, text);
    a.href = href;
    if (external) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return a;
  }
  function byId(id) {
    return document.getElementById(id);
  }

  /* ---------- email: try the default mail app first, then Gmail in a new tab ---------- */
  function mailtoUrl(subject, body) {
    var q = [];
    if (subject) q.push("subject=" + encodeURIComponent(subject));
    if (body) q.push("body=" + encodeURIComponent(body));
    return "mailto:" + S.email + (q.length ? "?" + q.join("&") : "");
  }
  function gmailUrl(subject, body) {
    return (
      "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(S.email) +
      "&su=" + encodeURIComponent(subject || "") + "&body=" + encodeURIComponent(body || "")
    );
  }
  function toast(text, linkText, href) {
    var old = document.querySelector(".toast");
    if (old) old.parentNode.removeChild(old);
    var t = put(document.body, h("div", "toast", text + " "));
    t.setAttribute("role", "status");
    if (linkText) put(t, link(linkText, href, "text-link", true));
    setTimeout(function () {
      if (t.parentNode) t.parentNode.removeChild(t);
    }, 9000);
  }
  // A browser cannot say whether a mail app opened. So: if the page was not left
  // (no blur, no tab change) within 1.5 seconds, Gmail is opened in a new tab instead.
  function launchMail(subject, body) {
    var away = false;
    function gone() {
      away = true;
    }
    window.addEventListener("blur", gone);
    document.addEventListener("visibilitychange", gone);
    window.location.href = mailtoUrl(subject, body);
    setTimeout(function () {
      window.removeEventListener("blur", gone);
      document.removeEventListener("visibilitychange", gone);
      if (away) return;
      var w = window.open(gmailUrl(subject, body), "_blank");
      if (w) w.opener = null;
      else toast("No mail app opened.", "Open Gmail", gmailUrl(subject, body));
    }, 1500);
  }
  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { done(true); },
        function () { done(false); }
      );
      return;
    }
    var tmp = put(document.body, h("textarea"));
    tmp.value = text;
    tmp.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(tmp);
    done(ok);
  }
  // "Email me" and "Copy email" buttons, used on the home and contact pages
  function mailButtons(parent, cls) {
    var wrap = put(parent, h("div", "mail-actions"));
    var send = put(wrap, h("button", cls || "btn small", "Email me"));
    send.type = "button";
    send.addEventListener("click", function () {
      launchMail();
    });
    var copy = put(wrap, h("button", cls || "btn small", "Copy email"));
    copy.type = "button";
    var timer = 0;
    copy.addEventListener("click", function () {
      copyText(S.email, function (ok) {
        copy.textContent = ok ? "Copied" : "Copy failed";
        clearTimeout(timer);
        timer = setTimeout(function () {
          copy.textContent = "Copy email";
        }, 1800);
      });
    });
    return wrap;
  }

  /* ---------- documents (certificates, resume) shown inside the page ---------- */
  function docSrc(file, hideToolbar) {
    if (/\.pdf$/i.test(file)) return file + "#" + (hideToolbar ? "toolbar=0&" : "") + "navpanes=0&view=FitH";
    return file;
  }
  function isImage(file) {
    return /\.(png|jpe?g|webp|gif)$/i.test(file);
  }
  function docView(parent, title, file, hideToolbar) {
    var box = put(parent, h("div", "doc-view"));
    if (isImage(file)) {
      var img = put(box, h("img", "doc-img"));
      img.src = file;
      img.alt = title;
    } else {
      var frame = put(box, h("iframe", "doc-frame"));
      frame.title = title;
      frame.src = docSrc(file, hideToolbar);
    }
    var fb = put(box, h("p", "doc-fallback", "Not showing on your device? "));
    put(fb, link("Open it in a new tab", file, "text-link", true));
    return box;
  }
  function certDialog() {
    var dlg = put(document.body, h("dialog", "modal viewer-modal"));
    dlg.setAttribute("aria-labelledby", "viewer-title");
    var body = put(dlg, h("div", "viewer-body"));
    var close = put(dlg, h("button", "icon-btn modal-close"));
    close.type = "button";
    close.setAttribute("aria-label", "Close certificate");
    close.innerHTML = CLOSE;
    close.addEventListener("click", function () {
      dlg.close();
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) dlg.close();
    });
    dlg.addEventListener("close", function () {
      document.body.classList.remove("lock");
      body.innerHTML = "";
    });
    return function (title, file) {
      body.innerHTML = "";
      var t = put(body, h("h2", "", title));
      t.id = "viewer-title";
      docView(body, title, file, true);
      document.body.classList.add("lock");
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
    };
  }

  /* ---------- theme ---------- */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }
  function setTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    try {
      localStorage.setItem("theme", t);
    } catch (e) {}
  }

  var SUN =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var CLOSE =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* ---------- header and footer ---------- */
  function buildHeader() {
    var header = byId("site-header");
    if (!header) return;

    var bar = put(header, h("div", "nav-inner"));

    var logo = put(bar, link("", "index.html", "logo"));
    logo.setAttribute("aria-label", S.name + ", home");
    put(logo, h("span", "logo-mark", S.initials));
    put(logo, h("span", "logo-name", S.name));

    var nav = put(bar, h("nav", "nav-links"));
    nav.id = "nav-links";
    nav.setAttribute("aria-label", "Main");
    for (var i = 0; i < S.nav.length; i++) {
      var item = S.nav[i];
      var a = put(nav, link(item.label, item.href, "nav-link"));
      if (item.key === page) {
        a.className += " active";
        a.setAttribute("aria-current", "page");
      }
    }

    var actions = put(bar, h("div", "nav-actions"));

    var themeBtn = put(actions, h("button", "icon-btn"));
    themeBtn.type = "button";
    themeBtn.setAttribute("aria-label", "Switch between light and dark theme");
    function paintThemeBtn() {
      themeBtn.innerHTML = currentTheme() === "dark" ? SUN : MOON;
    }
    paintThemeBtn();
    themeBtn.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
      paintThemeBtn();
    });

    var burger = put(actions, h("button", "icon-btn burger"));
    burger.type = "button";
    burger.setAttribute("aria-label", "Open menu");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-controls", "nav-links");
    burger.innerHTML =
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    burger.addEventListener("click", function () {
      var open = header.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function buildFooter() {
    var footer = byId("site-footer");
    if (!footer) return;
    var inner = put(footer, h("div", "footer-inner container"));
    put(inner, h("p", "footer-name", S.name + ", " + new Date().getFullYear()));
    var links = put(inner, h("div", "footer-links"));
    for (var i = 0; i < S.social.length; i++) {
      put(links, link(S.social[i].label, S.social[i].url, "", true));
    }
    put(links, link("Email", "mailto:" + S.email));
    var copy = put(links, h("button", "footer-copy", "Copy email"));
    copy.type = "button";
    var timer = 0;
    copy.addEventListener("click", function () {
      copyText(S.email, function (ok) {
        copy.textContent = ok ? "Copied" : "Copy failed";
        clearTimeout(timer);
        timer = setTimeout(function () {
          copy.textContent = "Copy email";
        }, 1800);
      });
    });
  }

  /* ---------- hero: name that writes itself in ---------- */
  function buildName(target, fullName) {
    var words = fullName.split(" ");
    target.textContent = ""; // clear the plain-text name from the HTML before animating it in
    // first name on line one, the rest on line two
    var lines = [words[0], words.slice(1).join(" ")];
    var count = 0;
    for (var l = 0; l < lines.length; l++) {
      var line = put(target, h("span", "line"));
      var inner = put(line, h("span", l === lines.length - 1 ? "mark" : ""));
      var text = lines[l];
      for (var c = 0; c < text.length; c++) {
        var ch = text.charAt(c);
        var span = put(inner, h("span", "ch", ch === " " ? " " : ch));
        span.style.setProperty("--i", count);
        count++;
      }
    }
    target.setAttribute("aria-label", fullName);
  }

  /* ---------- page background: plus marks that lean, spin and spring back near the cursor ---------- */
  function bgPattern() {
    var base = put(document.body, h("div", "bg-pattern"));
    base.setAttribute("aria-hidden", "true");
    put(base, h("i"));
    if (reduceMotion || !canHover) return; // touch screens and reduced motion keep the still pattern

    var canvas = put(document.body, h("canvas", "bg-canvas"));
    canvas.setAttribute("aria-hidden", "true");
    var ctx = canvas.getContext("2d");
    if (!ctx) {
      document.body.removeChild(canvas);
      return;
    }
    document.body.classList.add("pattern-live");

    var SPACING = 44; // same grid as the still pattern
    var ARM = 5; // half length of one plus arm
    var REACH = 110; // how far the cursor's influence goes
    var PUSH = 26; // how far a mark is pushed away at the cursor
    var marks = [];
    var rings = []; // click shockwaves
    var w = 0;
    var h2 = 0;
    var mouse = { x: -9999, y: -9999, on: false };
    var running = false;
    var colRest = [225, 231, 242];
    var colHot = [42, 68, 255];

    function parse(c, fallback) {
      var m = c.match(/\d+(\.\d+)?/g);
      if (c.charAt(0) === "#") {
        var s = c.slice(1);
        if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
        return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
      }
      return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : fallback;
    }
    function readColors() {
      var cs = getComputedStyle(document.documentElement);
      colRest = parse(cs.getPropertyValue("--pat").trim(), colRest);
      colHot = parse(cs.getPropertyValue("--blue").trim(), colHot);
      start();
    }

    function build() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h2 = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h2 * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h2 + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      marks = [];
      for (var gy = SPACING / 2; gy < h2 + SPACING; gy += SPACING) {
        for (var gx = SPACING / 2; gx < w + SPACING; gx += SPACING) {
          marks.push({ hx: gx, hy: gy, dx: 0, dy: 0, vx: 0, vy: 0, a: 0, va: 0, s: 1, vs: 0, heat: 0, rest: true });
        }
      }
      start();
    }

    function step() {
      var anyMoving = rings.length > 0 || mouse.on;
      var i;
      var m;
      // shockwaves grow, and shove marks that the ring passes over
      for (i = rings.length - 1; i >= 0; i--) {
        rings[i].r += 7;
        if (rings[i].r > 190) rings.splice(i, 1);
      }
      for (i = 0; i < marks.length; i++) {
        m = marks[i];
        var tx = 0;
        var ty = 0;
        var ta = 0;
        var ts = 1;
        var th = 0;
        var px = m.hx + m.dx;
        var py = m.hy + m.dy;
        if (mouse.on) {
          var ddx = m.hx - mouse.x;
          var ddy = m.hy - mouse.y;
          var d = Math.sqrt(ddx * ddx + ddy * ddy);
          if (d < REACH) {
            var f = 1 - d / REACH;
            f = f * f; // smooth falloff: strong at the cursor, gone at the edge
            var nx = d > 0.01 ? ddx / d : 0;
            var ny = d > 0.01 ? ddy / d : 0;
            tx = nx * PUSH * f;
            ty = ny * PUSH * f;
            ta = f * 1.4; // radians of spin
            ts = 1 + f * 0.9;
            th = Math.min(1, f * 1.6);
          }
        }
        for (var k = 0; k < rings.length; k++) {
          var rx = m.hx - rings[k].x;
          var ry = m.hy - rings[k].y;
          var rd = Math.sqrt(rx * rx + ry * ry);
          if (Math.abs(rd - rings[k].r) < 9 && rd > 0.01) {
            var fall = 1 - rings[k].r / 190;
            m.vx += (rx / rd) * 3.2 * fall;
            m.vy += (ry / rd) * 3.2 * fall;
            m.va += 0.12 * fall;
            th = Math.max(th, 0.7 * fall);
          }
        }
        // springs with a little overshoot
        m.vx += (tx - m.dx) * 0.14;
        m.vy += (ty - m.dy) * 0.14;
        m.va += (ta - m.a) * 0.12;
        m.vs += (ts - m.s) * 0.14;
        m.vx *= 0.78;
        m.vy *= 0.78;
        m.va *= 0.78;
        m.vs *= 0.78;
        m.dx += m.vx;
        m.dy += m.vy;
        m.a += m.va;
        m.s += m.vs;
        m.heat += (th - m.heat) * 0.18;
        var still =
          Math.abs(m.dx) < 0.02 && Math.abs(m.dy) < 0.02 && Math.abs(m.a) < 0.005 &&
          Math.abs(m.s - 1) < 0.005 && m.heat < 0.01 && Math.abs(m.vx) + Math.abs(m.vy) < 0.02;
        if (still) {
          m.dx = m.dy = m.a = m.vx = m.vy = m.va = m.vs = m.heat = 0;
          m.s = 1;
          m.rest = true;
        } else {
          m.rest = false;
          anyMoving = true;
        }
      }
      return anyMoving;
    }

    function draw() {
      ctx.clearRect(0, 0, w, h2);
      ctx.lineCap = "round";
      ctx.lineWidth = 1.6;
      var i;
      var m;
      // all resting marks in one batch
      ctx.strokeStyle = "rgb(" + colRest[0] + "," + colRest[1] + "," + colRest[2] + ")";
      ctx.beginPath();
      for (i = 0; i < marks.length; i++) {
        m = marks[i];
        if (!m.rest) continue;
        ctx.moveTo(m.hx - ARM, m.hy);
        ctx.lineTo(m.hx + ARM, m.hy);
        ctx.moveTo(m.hx, m.hy - ARM);
        ctx.lineTo(m.hx, m.hy + ARM);
      }
      ctx.stroke();
      // moving marks one by one: shifted, turned, scaled, tinted toward blue
      for (i = 0; i < marks.length; i++) {
        m = marks[i];
        if (m.rest) continue;
        var t = Math.min(1, m.heat);
        var r = Math.round(colRest[0] + (colHot[0] - colRest[0]) * t);
        var g = Math.round(colRest[1] + (colHot[1] - colRest[1]) * t);
        var b = Math.round(colRest[2] + (colHot[2] - colRest[2]) * t);
        ctx.strokeStyle = "rgb(" + r + "," + g + "," + b + ")";
        ctx.save();
        ctx.translate(m.hx + m.dx, m.hy + m.dy);
        ctx.rotate(m.a);
        ctx.scale(m.s, m.s);
        ctx.beginPath();
        ctx.moveTo(-ARM, 0);
        ctx.lineTo(ARM, 0);
        ctx.moveTo(0, -ARM);
        ctx.lineTo(0, ARM);
        ctx.stroke();
        ctx.restore();
      }
    }

    function frame() {
      var more = step();
      draw();
      if (more) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }
    function start() {
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    }

    document.addEventListener(
      "pointermove",
      function (e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.on = true;
        start();
      },
      { passive: true }
    );
    document.documentElement.addEventListener("pointerleave", function () {
      mouse.on = false;
      start();
    });
    document.addEventListener(
      "pointerdown",
      function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        rings.push({ x: e.clientX, y: e.clientY, r: 4 });
        start();
      },
      { passive: true }
    );
    window.addEventListener("resize", build);
    new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    readColors();
    build();
  }

  /* ---------- cards glow where the cursor is ---------- */
  function cardGlow() {
    if (!canHover) return;
    document.addEventListener(
      "pointermove",
      function (e) {
        var el = e.target.closest ? e.target.closest(".card, .skill-group, .hero-card, .resume-box") : null;
        if (!el) return;
        var r = el.getBoundingClientRect();
        el.style.setProperty("--cx", e.clientX - r.left + "px");
        el.style.setProperty("--cy", e.clientY - r.top + "px");
      },
      { passive: true }
    );
  }

  /* ---------- click anywhere: a blue bubble spreads out and fades ---------- */
  function clickBubble() {
    if (reduceMotion) return;
    document.addEventListener(
      "pointerdown",
      function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        var bubble = h("span", "ripple");
        bubble.style.left = e.clientX + "px";
        bubble.style.top = e.clientY + "px";
        bubble.setAttribute("aria-hidden", "true");
        // inside the details dialog the page is covered, so the bubble goes in the dialog
        var host = document.querySelector("dialog[open]") || document.body;
        host.appendChild(bubble);
        bubble.addEventListener("animationend", function () {
          if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
        });
      },
      { passive: true }
    );
  }

  /* ---------- buttons lean slightly toward the cursor ---------- */
  function magnetic() {
    if (reduceMotion || !canHover) return;
    var last = null;
    document.addEventListener(
      "pointermove",
      function (e) {
        var btn = e.target.closest ? e.target.closest(".btn") : null;
        if (last && last !== btn) {
          last.style.transform = "";
          last = null;
        }
        if (btn) {
          var r = btn.getBoundingClientRect();
          var dx = e.clientX - (r.left + r.width / 2);
          var dy = e.clientY - (r.top + r.height / 2);
          btn.style.transform = "translate(" + dx * 0.12 + "px," + dy * 0.2 + "px)";
          last = btn;
        }
      },
      { passive: true }
    );
  }

  /* ---------- project details dialog ---------- */
  function projectDialog() {
    var dlg = put(document.body, h("dialog", "modal"));
    dlg.setAttribute("aria-labelledby", "modal-title");
    var scroll = put(dlg, h("div", "modal-scroll"));
    var close = put(dlg, h("button", "icon-btn modal-close"));
    close.type = "button";
    close.setAttribute("aria-label", "Close details");
    close.innerHTML = CLOSE;

    close.addEventListener("click", function () {
      dlg.close();
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) dlg.close(); // a click on the dimmed area closes it
    });
    dlg.addEventListener("close", function () {
      document.body.classList.remove("lock");
    });

    function section(title, node) {
      put(scroll, h("h3", "", title));
      put(scroll, node);
    }

    return function (p) {
      var d = p.details || {};
      scroll.innerHTML = "";

      var meta = put(scroll, h("p", "meta"));
      put(meta, h("span", "cat", S.categories[p.category] || p.category));
      put(meta, h("span", "status", p.status));

      var title = put(scroll, h("h2", "", p.title));
      title.id = "modal-title";

      put(scroll, h("p", "text", p.desc)).style.marginTop = "14px";
      if (p.result) put(scroll, h("p", "result", p.result));

      if (d.image) {
        var img = put(scroll, h("img", "modal-img"));
        img.src = d.image;
        img.alt = p.title + " screenshot";
      }
      if (d.challenge) section("The challenge", h("p", "text", d.challenge));
      if (d.approach) section("My approach", h("p", "text", d.approach));
      if (d.features && d.features.length) {
        var fl = h("ul", "feature-grid");
        for (var f = 0; f < d.features.length; f++) put(fl, h("li", "", d.features[f]));
        section("Key features", fl);
      }
      if (d.learnings && d.learnings.length) {
        var ll = h("ul", "plain-list");
        for (var k = 0; k < d.learnings.length; k++) put(ll, h("li", "", d.learnings[k]));
        section("What I learned", ll);
      }

      var tags = put(scroll, h("ul", "tags"));
      for (var t = 0; t < p.tags.length; t++) put(tags, h("li", "", p.tags[t]));
      if (p.github || p.live) {
        var links = put(scroll, h("div", "row-links"));
        if (p.github) put(links, link("Code", p.github, "text-link", true));
        if (p.live) put(links, link("Live demo", p.live, "text-link", true));
      }

      document.body.classList.add("lock");
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
      scroll.scrollTop = 0;
    };
  }

  /* ---------- shared builders ---------- */
  function projectCard(p) {
    var card = h("article", "card project reveal");

    var main = put(card, h("div", "row-main"));
    put(main, h("h3", "", p.title));
    var meta = put(main, h("p", "meta"));
    put(meta, h("span", "cat", S.categories[p.category] || p.category));
    put(meta, h("span", "status", p.status));
    put(main, h("p", "desc", p.desc));
    if (p.result) put(main, h("p", "result", p.result));

    var side = put(card, h("div", "row-side"));
    var tags = put(side, h("ul", "tags"));
    for (var i = 0; i < p.tags.length; i++) put(tags, h("li", "", p.tags[i]));

    var links = put(side, h("div", "row-links"));
    if (p.details && openProject) {
      var more = put(links, h("button", "btn small", "Show details"));
      more.type = "button";
      more.addEventListener("click", function () {
        openProject(p);
      });
    }
    if (p.github) put(links, link("Code", p.github, "text-link", true));
    if (p.live) put(links, link("Live demo", p.live, "text-link", true));
    if (!links.childNodes.length) side.removeChild(links);
    return card;
  }

  function dots(level) {
    var idx = S.levels.indexOf(level);
    var filled = idx === -1 ? 1 : S.levels.length - idx;
    var d = h("span", "dots-row");
    d.setAttribute("role", "img");
    d.setAttribute("aria-label", level);
    for (var i = 0; i < S.levels.length; i++) {
      put(d, h("i", i < filled ? "on" : ""));
    }
    return d;
  }

  function entryRow(left, title, sub, text) {
    var row = h("article", "entry");
    put(row, h("p", "entry-when", left));
    var body = put(row, h("div", "entry-body"));
    put(body, h("h3", "", title));
    if (sub) put(body, h("p", "entry-sub", sub));
    if (text) put(body, h("p", "", text));
    return row;
  }

  /* ---------- pages ---------- */
  var pages = {};

  pages.home = function () {
    openProject = projectDialog();

    var chip = byId("availability");
    if (chip) chip.textContent = S.availability;
    var sub = byId("hero-sub");
    if (sub) sub.textContent = S.heroSub;

    var nameEl = byId("hero-name");
    if (nameEl) buildName(nameEl, S.name);

    // card beside the name: your photo (or a placeholder) and your recent work
    var card = byId("hero-card");
    if (card) {
      if (S.photo) {
        var img = put(card, h("img", "avatar"));
        img.src = S.photo;
        img.alt = "Portrait of " + S.name;
      } else {
        var ph = put(card, h("div", "avatar ph", S.initials));
        ph.setAttribute("aria-hidden", "true");
      }
      put(card, h("h2", "", "Recent achievements"));
      var ul = put(card, h("ul"));
      var list3 = S.achievements || [];
      for (var i = 0; i < list3.length && i < 3; i++) {
        var li = put(ul, h("li"));
        var a = put(li, h("a"));
        a.href = list3[i].href || "#";
        if (!list3[i].href) a.removeAttribute("href");
        put(a, h("span", "t", list3[i].title));
        put(a, h("span", "s", list3[i].line));
      }
    }

    var panelMail = byId("panel-mail");
    if (panelMail) mailButtons(panelMail.parentNode, "btn small on-blue");

    var list = byId("featured");
    if (list) {
      var shown = 0;
      for (var p = 0; p < S.projects.length && shown < 3; p++) {
        if (S.projects[p].featured) {
          put(list, projectCard(S.projects[p]));
          shown++;
        }
      }
    }

    var exploring = byId("exploring");
    if (exploring) {
      for (var e = 0; e < S.exploring.length; e++) put(exploring, h("li", "", S.exploring[e]));
    }
    var mail = byId("panel-mail");
    if (mail) {
      mail.href = "mailto:" + S.email;
      mail.textContent = S.email;
    }
  };

  pages.about = function () {
    var text = byId("about-text");
    for (var i = 0; i < S.about.length; i++) put(text, h("p", i === 0 ? "big" : "", S.about[i]));

    var blocks = byId("about-blocks");
    for (var b = 0; b < S.aboutBlocks.length; b++) {
      var blk = put(blocks, h("div", "block reveal"));
      put(blk, h("h3", "", S.aboutBlocks[b].title));
      put(blk, h("p", "", S.aboutBlocks[b].text));
    }

    var facts = byId("facts");
    function fact(label, value, href) {
      put(facts, h("dt", "", label));
      var dd = put(facts, h("dd"));
      if (href) put(dd, link(value, href, "text-link"));
      else dd.textContent = value;
    }
    fact("Studying", "B.Tech, Computer Science & Design");
    fact("College", "MITS Gwalior");
    fact("Based in", S.location);
    fact("Status", S.availability);
    fact("Email", S.email, "mailto:" + S.email);

    var interests = byId("interests");
    for (var n = 0; n < S.interests.length; n++) put(interests, h("li", "", S.interests[n]));
    var exploring = byId("about-exploring");
    for (var e = 0; e < S.exploring.length; e++) put(exploring, h("li", "", S.exploring[e]));
  };

  pages.projects = function () {
    openProject = projectDialog();

    var bar = byId("filters");
    var list = byId("project-list");
    var active = "all";

    function render() {
      list.innerHTML = "";
      var shown = 0;
      for (var i = 0; i < S.projects.length; i++) {
        if (active === "all" || S.projects[i].category === active) {
          put(list, projectCard(S.projects[i]));
          shown++;
        }
      }
      if (shown === 0) put(list, h("p", "empty", "No projects in this group yet."));
      var buttons = bar.querySelectorAll("button");
      for (var b = 0; b < buttons.length; b++) {
        var on = buttons[b].getAttribute("data-key") === active;
        buttons[b].className = on ? "chip-btn on" : "chip-btn";
        buttons[b].setAttribute("aria-pressed", on ? "true" : "false");
      }
    }

    function addFilter(key, label) {
      var btn = put(bar, h("button", "chip-btn", label));
      btn.type = "button";
      btn.setAttribute("data-key", key);
      btn.addEventListener("click", function () {
        active = key;
        render();
      });
    }
    addFilter("all", "All");
    for (var key in S.categories) {
      if (Object.prototype.hasOwnProperty.call(S.categories, key)) addFilter(key, S.categories[key]);
    }
    render();
  };

  pages.skills = function () {
    var legend = byId("legend");
    for (var l = 0; l < S.levels.length; l++) {
      var item = put(legend, h("span", "legend-item"));
      put(item, dots(S.levels[l]));
      put(item, h("span", "", S.levels[l]));
    }
    var root = byId("skill-groups");
    for (var g = 0; g < S.skills.length; g++) {
      var group = put(root, h("section", "skill-group reveal"));
      put(group, h("h2", "", S.skills[g].group));
      var ul = put(group, h("ul"));
      for (var i = 0; i < S.skills[g].items.length; i++) {
        var s = S.skills[g].items[i];
        var li = put(ul, h("li"));
        put(li, h("span", "skill-name", s.name));
        put(li, dots(s.level));
      }
    }
  };

  pages.experience = function () {
    var root = byId("entries");
    for (var i = 0; i < S.experience.length; i++) {
      var x = S.experience[i];
      put(root, entryRow(x.dates, x.role, x.org, x.text));
    }
  };

  pages.education = function () {
    var root = byId("entries");
    for (var i = 0; i < S.education.length; i++) {
      var e = S.education[i];
      put(root, entryRow(e.dates, e.title, e.place, e.text));
    }
    var viewCert = certDialog();
    var certs = byId("certs");
    for (var c = 0; c < S.certificates.length; c++) {
      var cert = S.certificates[c];
      var li = put(certs, h("li"));
      var main = put(li, h("div"));
      put(main, h("p", "cert-title", cert.title));
      put(main, h("p", "cert-sub", cert.issuer + ", " + cert.year));
      var acts = put(li, h("div", "cert-actions"));
      if (cert.file) {
        var vb = put(acts, h("button", "btn small", "View certificate"));
        vb.type = "button";
        vb.addEventListener("click", viewCert.bind(null, cert.title, cert.file));
      }
      if (cert.link) put(acts, link("Check online", cert.link, "text-link", true));
    }
  };

  pages.resume = function () {
    var dl = byId("resume-download");
    dl.href = S.resume;
    dl.setAttribute("download", "");
    var file = byId("resume-file");
    if (file) file.textContent = S.resume;
    var holder = byId("resume-view");
    if (holder) docView(holder, "Resume of " + S.name, S.resume, false);
  };

  pages.contact = function () {
    var mail = byId("contact-mail");
    mail.href = "mailto:" + S.email;
    mail.textContent = S.email;

    // for computers with no email app: the mail app opens first, then Gmail; or copy the address
    mailButtons(mail.parentNode.insertBefore(h("div"), mail.nextSibling));

    var info = byId("contact-info");
    function row(label, node) {
      put(info, h("dt", "", label));
      var dd = put(info, h("dd"));
      dd.appendChild(node);
    }
    row("Based in", document.createTextNode(S.location));
    row("Status", document.createTextNode(S.availability));
    var social = h("span", "social-list");
    for (var i = 0; i < S.social.length; i++) {
      put(social, link(S.social[i].label, S.social[i].url, "text-link", true));
    }
    row("Elsewhere", social);

    var form = byId("contact-form");
    var note = byId("form-note");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = form.elements["name"].value.trim();
      var email = form.elements["email"].value.trim();
      var message = form.elements["message"].value.trim();
      if (!name || !email || !message) {
        note.textContent = "Fill in your name, email and message first.";
        return;
      }
      var subject = "Portfolio message from " + name;
      var body = message + "\n\nFrom: " + name + " (" + email + ")";
      launchMail(subject, body);
      note.textContent = "Opening your mail app with the message ready. If none opens, Gmail will open in a new tab.";
    });
  };

  /* ---------- start ---------- */
  // any email link on the site goes through the same "mail app first, Gmail second" logic
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="mailto:"]') : null;
    if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    launchMail();
  });
  buildHeader();
  buildFooter();
  if (pages[page]) pages[page]();

  // blocks that fade in as they scroll into view (the CSS does the animating)
  var extra = document.querySelectorAll(".panel, .resume-box, .certs, .entries, .legend");
  for (var r = 0; r < extra.length; r++) extra[r].className += " reveal";

  bgPattern();
  cardGlow();
  magnetic();
  clickBubble();
})();
