/* Tall Order Digital: keeps an embedded chart's frame as tall as the chart (Dec 16, 2026).
   Sites that show one of our charts (the code from a story's "Use this chart on your site" button) can load this file
   once on their page: https://tallorderdigital.com/assets/embed-resize.js. Each chart frame tells the page its height
   (assets/embed.js, postMessage { todEmbed: 1, h }), and this sets that frame's height. Without it, the frame keeps the
   height written in the code. It reads nothing else from the page and sends nothing anywhere. */
(function () {
  if (window.__todEmbedResize) return;
  window.__todEmbedResize = true;
  var OK = /^https:\/\/(tallorderdigital\.com|www\.tallorderdigital\.com|shawn-nafziger\.github\.io)$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;  // the last two for local testing
  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || d.todEmbed !== 1 || typeof d.h !== "number" || !OK.test(e.origin)) return;
    var frames = document.getElementsByTagName("iframe");
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow === e.source) {
        frames[i].style.height = Math.max(120, Math.min(4000, Math.ceil(d.h))) + "px";
        frames[i].setAttribute("scrolling", "no");
      }
    }
  });
})();
