/* Tall Order Digital: light/dark toggle.
   - A first visit opens dark (Dec 1, 2026; it followed the reader's system setting before that).
   - Clicking a .theme-toggle button switches theme and remembers it (localStorage "tod-theme").
   - Each page also carries a one-line script in <head> that applies the saved choice
     before anything draws, so there's no flash of the wrong theme:
       <script>try{var t=localStorage.getItem("tod-theme");document.documentElement.dataset.theme=t==="light"||t==="dark"?t:"dark"}catch(e){document.documentElement.dataset.theme="dark"}</script>
   - The CSS reads :root[data-theme="light" | "dark"]; story charts already redraw when data-theme changes. */
(function () {
  var root = document.documentElement;
  // Dark unless the reader chose light (the line in <head> normally sets this before the page draws).
  if (root.dataset.theme !== "light" && root.dataset.theme !== "dark") root.dataset.theme = "dark";

  function current() {
    return root.dataset.theme === "light" ? "light" : "dark";
  }

  function sync() {
    var theme = current();
    var next = theme === "dark" ? "light" : "dark";
    document.querySelectorAll(".theme-toggle").forEach(function (btn) {
      btn.setAttribute("aria-label", "Switch to " + next + " mode");
      btn.setAttribute("title", "Switch to " + next + " mode");
      btn.dataset.showing = theme;
    });
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".theme-toggle");
    if (!btn) return;
    var next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("tod-theme", next); } catch (err) {}
    sync();
    if (window.goatcounter && window.goatcounter.count) {
      try { window.goatcounter.count({ path: "theme/" + next, event: true }); } catch (err) {}
    }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sync);
  else sync();
})();
