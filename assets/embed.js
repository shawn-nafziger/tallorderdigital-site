/* "Use this chart on your site" (Dec 16, 2026). Lets bloggers, teachers and newsrooms put one of our charts on their own
   page, with a credit line and link back to the story under it (that link outside the frame is the backlink).
   Two jobs, on story pages whose <main> carries data-embed (the opt-in; see EMBED_PAGES in tools/apply-subscribe.py):
   1. On the story: a </> button beside each chart's bookmark (assets/saved.js puts the bookmark there first). It opens a
      small panel with a light/dark choice and the code to copy: an <iframe> of this page with ?embed=<chart id>, the credit
      line, and an optional script (assets/embed-resize.js) that keeps the frame as tall as the chart.
   2. In the frame: when the address has ?embed=<chart id>, the page shows only that chart card, plus a line linking to the
      full story and naming the data source; everything else is hidden, not removed, so the charts' own styles and
      scripts keep working. A line in <head> (embed-head, written by the same tool) hides the page until this is done,
      picks the theme (?theme=light|dark, light by default; never the reader's saved choice) and stops GoatCounter's
      normal page count. The frame tells the page around it its height (postMessage), for embed-resize.js.
   Counts in GoatCounter: embed/copy/<page>/<chart> and embed/link/<page>/<chart> (events) when the code or link is copied;
   embed/<page>/<chart> (a visit, whose referrer is the site showing the chart) each time an embedded chart is seen.
   Charts are found with assets/saved.js's finder and its fixed chart ids, so this file must load after it.
   Master copy: tallorderdigital-site/assets/embed.js. Story pages carry an inline copy written by tools/apply-subscribe.py.
   Styles: "embed:start" / "embed:end" in assets/site.css. */
(function () {
  var S = window.todSaved;
  var main = document.querySelector("main[data-embed]");
  if (!S || !main) return;
  var NS = "http://www.w3.org/2000/svg";
  var root = document.documentElement;
  var want = new URLSearchParams(location.search).get("embed");
  var canonEl = document.querySelector('link[rel="canonical"][href]');
  var canon = canonEl ? canonEl.href : location.href.split(/[?#]/)[0];
  var pageName = (S.rel(location).split("/").filter(Boolean).pop() || "home");
  var clean = function (s) { return (s || "").replace(/\s+/g, " ").trim(); };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/[<]/g, "&lt;").replace(/[>]/g, "&gt;").replace(/"/g, "&quot;"); };

  // The data credit, from the footer line that starts "Data:" (first sentence only).
  function dataSource() {
    var ps = document.querySelectorAll("footer p");
    for (var i = 0; i < ps.length; i++) {
      var t = clean(ps[i].textContent);
      if (/^data:/i.test(t)) return t.replace(/^data:\s*/i, "").split(/\.\s/)[0].replace(/\.$/, "");
    }
    return "";
  }
  function count(path, title, event) {
    var tries = 0;
    (function go() {
      var gc = window.goatcounter;
      if (gc && gc.count) { try { gc.count({ path: path, title: title || path, event: !!event }); } catch (e) {} return; }
      if (++tries < 40) setTimeout(go, 250);  // count.js loads async; give it up to 10 seconds
    })();
  }

  // ---- 2. In the frame -------------------------------------------------------------------------------------------
  function embedMode() {
    var charts = S.findCharts(document), ch = null;
    for (var i = 0; i < charts.length; i++) if (charts[i].id === want || charts[i].el.id === want) ch = charts[i];
    var info = S.pageInfo(document);
    var target = ch ? ch.el : main;
    // Hide everything that isn't the chart or on the way to it.
    for (var a = target; a && a !== document.body; a = a.parentElement) {
      if (a !== target) a.classList.add("embed-path");
      var sib = a.parentElement ? a.parentElement.children : [];
      for (var j = 0; j < sib.length; j++) if (sib[j] !== a && !/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(sib[j].tagName)) sib[j].classList.add("embed-off");
    }
    target.classList.add("embed-target");
    var credit = document.createElement("p");
    credit.className = "embed-credit";
    var back = canon + (canon.indexOf("?") < 0 ? "?" : "&") + "ref=embed";
    if (ch) {
      var src = dataSource();
      credit.innerHTML = 'From <a href="' + esc(back) + '">Tall Order Digital</a>: <a href="' + esc(back) + '">' + esc(info.t) + ' →</a>' +
        (src ? '<span class="embed-src">Data: ' + esc(src) + "</span>" : "");
    } else {
      // An unknown or renamed chart id: say so, and link to the story.
      for (var k = 0; k < main.children.length; k++) main.children[k].classList.add("embed-off");
      credit.innerHTML = 'This chart can’t be shown here. <a href="' + esc(back) + '">See it on Tall Order Digital →</a>';
      target = credit;
    }
    (ch ? ch.el.parentElement : main).insertBefore(credit, ch ? ch.el.nextSibling : null);
    // Links leave the frame in a new tab (the how-to link, the credit line, links in notes).
    document.querySelectorAll(".embed-target a[href], .embed-credit a[href]").forEach(function (l) {
      l.target = "_blank"; l.rel = "noopener";
    });
    root.classList.add("embed-ready");
    // Tell the page around the frame how tall to make it (assets/embed-resize.js listens).
    var last = 0;
    function tell() {
      var h = Math.ceil(document.body.getBoundingClientRect().height);
      if (h && h !== last && window.parent !== window) { last = h; try { window.parent.postMessage({ todEmbed: 1, h: h }, "*"); } catch (e) {} }
    }
    tell();
    if (window.ResizeObserver) new ResizeObserver(tell).observe(document.body); else setInterval(tell, 1000);
    window.addEventListener("load", tell);
    if (ch) count("embed/" + pageName + "/" + ch.id, "embed/" + pageName + "/" + ch.id + " (" + ch.title + ")", false);
  }

  // ---- 1. On the story: the </> button and its panel -------------------------------------------------------------
  var dlg, cur = null, theme = "light";
  function icon() {
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
    s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
    s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    ["M8.5 7 3.5 12l5 5", "M15.5 7l5 5-5 5", "M13.5 4.5l-3 15"].forEach(function (d) {
      var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p);
    });
    return s;
  }
  function code(ch) {
    var info = S.pageInfo(document), src = dataSource();
    var h = Math.ceil(ch.el.getBoundingClientRect().height) + 64;
    var url = canon + "?embed=" + encodeURIComponent(ch.id) + "&theme=" + theme;
    return '<iframe src="' + esc(url) + '" title="' + esc(ch.title) + ' (Tall Order Digital)" width="100%" height="' + h +
      '" style="border:0;max-width:860px" loading="lazy"></iframe>\n' +
      '<p>Chart: <a href="' + esc(canon) + '">' + esc(info.t) + "</a>, from Tall Order Digital." + (src ? " Data: " + esc(src) + "." : "") + "</p>\n" +
      '<script async src="https://tallorderdigital.com/assets/embed-resize.js"></' + "script>";
  }
  function copy(text, done) {
    function fallback() {
      var t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      dlg.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      dlg.removeChild(t); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    else fallback();
  }
  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "embed-panel";
    dlg.setAttribute("aria-labelledby", "embed-h");
    dlg.innerHTML =
      '<form method="dialog" class="embed-x-f"><button class="embed-x" aria-label="Close">×</button></form>' +
      '<h2 id="embed-h">Use this chart on your site</h2>' +
      '<p class="embed-name"></p>' +
      '<p>Paste this code into your web page or blog. The chart works just as it does here, and the line under it ' +
      'gives credit and links back to the story.</p>' +
      '<fieldset class="embed-theme"><legend>Colors</legend>' +
      '<label><input type="radio" name="embed-theme" value="light" checked> Light</label>' +
      '<label><input type="radio" name="embed-theme" value="dark"> Dark</label></fieldset>' +
      '<label class="sr-only" for="embed-code">Code to copy</label>' +
      '<textarea id="embed-code" readonly rows="6" spellcheck="false"></textarea>' +
      '<div class="embed-acts"><button type="button" class="embed-copy">Copy code</button>' +
      '<button type="button" class="embed-link">Copy a link instead</button></div>' +
      '<p class="embed-msg" role="status"></p>' +
      '<p class="embed-terms">Free to use with the credit line and link. Please keep both.</p>';
    document.body.appendChild(dlg);
    var ta = dlg.querySelector("textarea"), msg = dlg.querySelector(".embed-msg");
    dlg.addEventListener("change", function (e) {
      if (e.target.name !== "embed-theme") return;
      theme = e.target.value; ta.value = code(cur); msg.textContent = "";
    });
    ta.addEventListener("focus", function () { ta.select(); });
    dlg.querySelector(".embed-copy").addEventListener("click", function () {
      copy(ta.value, function (ok) {
        msg.textContent = ok ? "Copied. Paste it into your page." : "Select the code above and copy it.";
        if (!ok) ta.select();
        if (ok) count("embed/copy/" + pageName + "/" + cur.id, "embed/copy/" + pageName + "/" + cur.id + " (" + theme + ")", true);
      });
    });
    dlg.querySelector(".embed-link").addEventListener("click", function () {
      copy(canon + "#" + cur.id, function (ok) {
        msg.textContent = ok ? "Link copied." : "Couldn’t copy the link: " + canon + "#" + cur.id;
        if (ok) count("embed/link/" + pageName + "/" + cur.id, "embed/link/" + pageName + "/" + cur.id, true);
      });
    });
    // A click on the dimmed area outside the panel closes it.
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }
  function open(ch) {
    if (!dlg) build();
    cur = ch;
    dlg.querySelector(".embed-name").textContent = ch.title;
    dlg.querySelector(".embed-msg").textContent = "";
    dlg.querySelector("textarea").value = code(ch);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  function storyMode() {
    S.findCharts(document).forEach(function (ch) {
      var save = ch.el.querySelector(".save-chart-btn");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "embed-chart-btn";
      b.title = "Use this chart on your site";
      b.setAttribute("aria-label", "Use this chart on your site: " + ch.title);
      b.appendChild(icon());
      b.addEventListener("click", function () { open(ch); });
      if (save && save.classList.contains("save-corner")) {
        b.classList.add("embed-corner");
        save.parentNode.insertBefore(b, save.nextSibling);
        // saved.js keeps the title 36px clear of the bookmark; make room for both buttons.
        var top = ch.titleEl && ch.el.contains(ch.titleEl) ? ch.titleEl : ch.el.firstElementChild;
        if (top && top.style.paddingRight === "36px") top.style.paddingRight = "76px";
      } else if (save) {
        save.parentNode.insertBefore(b, save.nextSibling);  // floated right too, so it sits just left of the bookmark
      }
    });
  }

  function init() { if (want) embedMode(); else storyMode(); }
  // After saved.js has put its bookmarks on the charts (it also waits for DOMContentLoaded, and loads first).
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
