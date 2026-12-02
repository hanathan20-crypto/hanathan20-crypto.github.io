// Keyboard shortcuts on project pages: H = home, S = share (copy link).
(function () {
  const home = document.querySelector("[data-home]");

  function share() {
    const url = location.href;
    if (navigator.share) {
      navigator.share({ title: document.title, url }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => flash("Link copied"));
    }
  }

  function flash(text) {
    const el = document.createElement("div");
    el.textContent = text;
    el.style.cssText =
      "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);" +
      "background:#ececec;border-radius:999px;padding:8px 16px;" +
      "font:12px var(--mono);";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  document.querySelectorAll("[data-share]").forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); share(); })
  );

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/input|textarea/i.test(e.target.tagName) || e.target.isContentEditable) return;
    const k = e.key.toLowerCase();
    if (k === "h" && home) location.href = home.href;
    if (k === "s") share();
  });
})();
