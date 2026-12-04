// Local edit mode. Only active when previewing on this computer
// (python3 tools/serve.py). Press E or click "Edit [E]" to edit text on
// the page. Changes save to the file automatically as you type (and
// again when you stop editing or leave the page). Esc stops editing.
// If the file changed on disk after this page loaded (e.g. Claude edited
// it), saving is refused so newer changes aren't overwritten; reload first.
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

  const target = location.pathname === "/" ? "/index.html" : location.pathname;
  let editing = false;
  let dirty = false;
  let timer = null;
  let conflict = false;
  // The file's version when this page loaded; sent with each save.
  let base = null;
  fetch(target, { method: "HEAD", cache: "no-store" })
    .then((r) => { base = r.headers.get("X-Mtime"); })
    .catch(() => {});

  function render(msg) {
    chip.textContent = msg || (editing ? "Editing · saves automatically · Esc stop" : "Edit [E]");
  }

  function serialize() {
    const doc = document.documentElement.cloneNode(true);
    doc.querySelectorAll("[data-edit-ui]").forEach((n) => n.remove());
    const body = doc.querySelector("body");
    body.removeAttribute("contenteditable");
    body.style.removeProperty("outline");
    if (!body.getAttribute("style")) body.removeAttribute("style");
    return "<!doctype html>\n" + doc.outerHTML + "\n";
  }

  async function save(opts) {
    clearTimeout(timer);
    if (!dirty || conflict) return;
    dirty = false;
    const keepalive = !!(opts && opts.leaving);
    if (!keepalive) render("Saving…");
    try {
      const res = await fetch(target, {
        method: "PUT",
        headers: Object.assign({ "Content-Type": "text/html; charset=utf-8" },
                               base ? { "X-Base-Mtime": base } : {}),
        body: serialize(),
        keepalive,
      });
      if (res.status === 409) {
        conflict = true;
        setEditing(false);
        render("Page changed on disk — press Cmd+R to reload, then edit again");
        return;
      }
      if (!res.ok) throw new Error(await res.text());
      base = res.headers.get("X-Mtime") || base;
      if (!keepalive) {
        render("Saved");
        setTimeout(() => { if (!dirty) render(); }, 1200);
      }
    } catch (err) {
      dirty = true;
      render("Save failed — is tools/serve.py running?");
      console.error(err);
    }
  }

  function setEditing(on) {
    editing = on;
    document.body.contentEditable = on ? "true" : "false";
    chip.contentEditable = "false";
    document.body.style.outline = on ? "none" : "";
    if (!on) save();
    render();
  }

  // While editing, clicking a link should place the cursor, not navigate.
  document.addEventListener("click", (e) => {
    if (editing && e.target.closest("a") && !e.target.closest("[data-edit-ui]")) e.preventDefault();
  }, true);

  document.addEventListener("input", () => {
    if (!editing) return;
    dirty = true;
    render("Editing · unsaved…");
    clearTimeout(timer);
    timer = setTimeout(save, 700);
  });

  chip.addEventListener("click", () => { if (conflict) location.reload(); else setEditing(!editing); });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
      if (editing || dirty) { e.preventDefault(); save(); }
      return;
    }
    if (e.key === "Escape" && editing) { setEditing(false); return; }
    if (!editing && !conflict && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "e"
        && !/input|textarea/i.test(e.target.tagName)) {
      setEditing(true);
    }
  });

  // Leaving the page (back button, link, closing the tab) saves anything pending.
  window.addEventListener("pagehide", () => save({ leaving: true }));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") save({ leaving: true });
  });

  render();
})();
