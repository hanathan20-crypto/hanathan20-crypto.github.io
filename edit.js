// Local edit mode. Only active when previewing on this computer
// (python3 tools/serve.py). Press E or click "Edit [E]" to edit text on
// the page, Cmd/Ctrl+S to save it back to the file, Esc to stop editing.
// On the live website this script does nothing.
(function () {
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;

  const chip = document.createElement("button");
  chip.type = "button";
  chip.setAttribute("data-edit-ui", "");
  chip.style.cssText =
    "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9;" +
    "border:0;border-radius:12px;padding:0 12px;height:30px;cursor:pointer;" +
    "background:rgba(224,224,224,.85);color:#000;" +
    "font:12px/15px 'IBM Plex Mono',SFMono-Regular,Menlo,monospace;letter-spacing:.02em;";
  document.body.appendChild(chip);

  let editing = false;
  let dirty = false;

  function render(msg) {
    chip.textContent = msg || (editing
      ? (dirty ? "Unsaved · ⌘S save · Esc stop" : "Editing · ⌘S save · Esc stop")
      : "Edit [E]");
  }

  function setEditing(on) {
    editing = on;
    document.body.contentEditable = on ? "true" : "false";
    chip.contentEditable = "false";
    document.body.style.outline = on ? "none" : "";
    render();
  }

  // While editing, clicking a link should place the cursor, not navigate.
  document.addEventListener("click", (e) => {
    if (editing && e.target.closest("a") && !e.target.closest("[data-edit-ui]")) e.preventDefault();
  }, true);

  document.addEventListener("input", () => { if (editing) { dirty = true; render(); } });

  async function save() {
    const doc = document.documentElement.cloneNode(true);
    doc.querySelectorAll("[data-edit-ui]").forEach((n) => n.remove());
    const body = doc.querySelector("body");
    body.removeAttribute("contenteditable");
    body.style.removeProperty("outline");
    if (!body.getAttribute("style")) body.removeAttribute("style");
    const html = "<!doctype html>\n" + doc.outerHTML + "\n";
    render("Saving…");
    try {
      const res = await fetch(location.pathname === "/" ? "/index.html" : location.pathname, {
        method: "PUT",
        headers: { "Content-Type": "text/html; charset=utf-8" },
        body: html,
      });
      if (!res.ok) throw new Error(await res.text());
      dirty = false;
      render("Saved");
      setTimeout(() => render(), 1200);
    } catch (err) {
      render("Save failed — is tools/serve.py running?");
      console.error(err);
    }
  }

  chip.addEventListener("click", () => setEditing(!editing));

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
      if (editing || dirty) { e.preventDefault(); save(); }
      return;
    }
    if (e.key === "Escape" && editing) { setEditing(false); return; }
    if (!editing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "e"
        && !/input|textarea/i.test(e.target.tagName)) {
      setEditing(true);
    }
  });

  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  render();
})();
