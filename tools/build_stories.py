"""Generate the story list on the homepage and a page per story.

Edit STORIES below, then run:  python3 tools/build_stories.py
Story pages that already exist are NOT overwritten, so your written
text is safe. Delete a page file if you want it regenerated.
"""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# (date, title, categories) — newest first, as shown on the homepage.
STORIES = [
    ("2026-12", "Losing an Investment I Led: Shopstack and My Learnings", "Investments, Learnings"),
    ("2026-11", "Hosting a Fireside with Craig Barratt, Chairman of Intel", "Ventures, Stories"),
    ("2026-10", "Interviewing Jeremy Cabral, Co-Founder of Finder", "Ventures, Stories"),
    ("2026", "My First Venture Investment: Fracta", "Investments, Collectibles"),
    ("2026", "Finalist at the 2026 Oceania Trans-Tasman Case Competition", "Competitions, Business"),
    ("2026-07", "Joining NextGen Ventures", "Ventures, Career"),
    ("2026-06", "Joining Superstat and Selling to Basketball Coaches", "Startups, Growth"),
    ("2026-01", "My Time at J.P. Morgan", "Finance, Career"),
    ("2025-12", "Winning the Edtechnical AI Forecasting Competition", "AI, Competitions"),
    ("2025-01", "Receiving the Finance and Banking Co-op Scholarship", "Education"),
    ("2025-01", "Starting University at UNSW", "Education"),
    ("2024-12", "Finishing High School", "Education, Stories"),
    ("2022", "Building a Battery-Powered Race Car – Energy Breakthrough Challenge (2nd Place)", "Engineering, Build"),
    ("2019–2024", "My Basketball Career", "Sports, Stories"),
    ("2019–2024", "My Years as a Competitive Swimmer", "Sports, Stories"),
    ("2019–2024", "Playing in the Senior Band", "Music, Stories"),
    ("2018", "Becoming a Professional Pokémon Player", "Collectibles, Competitions, Stories"),
]


def slugify(title: str) -> str:
    s = title.lower().replace("é", "e").replace("&", "and")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:60].rstrip("-")


def meta_date(d: str) -> str:
    """2026-11 -> 11.2026, 2026 -> 2026, 2019–2024 stays."""
    parts = d.split("-")
    if len(parts) == 2 and len(parts[1]) == 2:
        return f"{parts[1]}.{parts[0]}"
    return d


PAGE = """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} — Nathan</title>
  <link rel="stylesheet" href="../styles.css?v=3">
</head>
<body>
  <header class="topbar">
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="../index.html" data-home>Nathan</a><span>/</span><a href="../index.html#stories">Stories</a>
    </nav>
    <a class="chip mono" href="../index.html">← Home [H]</a>
  </header>

  <article class="story">
    <h1 class="story__title">{title}</h1>

    <aside class="story__meta mono">
      <p><time>{date}</time></p>
      <p class="by">By <a href="../index.html">Nathan</a></p>
      <p class="by">{cats}</p>
      <div class="story__actions">
        <a href="../index.html"><span>[H]</span><span>Home</span></a>
        <button type="button" data-share><span>[S]</span><span>Share</span></button>
      </div>
    </aside>

    <!-- EDIT: context (no heading), then Outcome and What I learned. -->
    <div class="story__body">
      <p>[Draft] Context: where you were, what was going on, and what you did.</p>

      <h2>Outcome</h2>
      <p>[Draft] What happened in the end.</p>

      <h2>What I learned</h2>
      <p>[Draft] The main lessons, kept short.</p>
    </div>
  </article>

  <script src="../site.js"></script>
  <script src="../edit.js"></script>
</body>
</html>
"""

ITEM = """        <li>
          <a href="stories/{slug}.html">
            <span class="list__date">{date}</span>
            <span class="list__main">
              <h2>{title}</h2>
            </span>
            <span class="list__tags">{cats}</span>
          </a>
        </li>"""


def main() -> None:
    out = ROOT / "stories"
    out.mkdir(exist_ok=True)
    items = []
    for date, title, cats in STORIES:
        slug = slugify(title)
        t, c = html.escape(title), html.escape(cats)
        page = out / f"{slug}.html"
        if not page.exists():
            page.write_text(PAGE.format(title=t, date=meta_date(date), cats=c))
        items.append(ITEM.format(slug=slug, date=date, title=t, cats=c))

    index = ROOT / "index.html"
    src = index.read_text()
    new = re.sub(
        r"(<!-- STORIES:START -->).*?(\n[ \t]*<!-- STORIES:END -->)",
        lambda m: m.group(1) + "\n" + "\n".join(items) + m.group(2),
        src,
        flags=re.S,
    )
    index.write_text(new)
    print(f"{len(STORIES)} stories; pages in {out}")


if __name__ == "__main__":
    main()
