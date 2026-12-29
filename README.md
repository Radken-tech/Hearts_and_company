# Radken Comics

Live at **https://radken-comics.pages.dev**. Publish by pushing to the `main` branch; the old `radken-comics` branch is no longer used. The old addresses forward to the new one.

A free, mobile-friendly comics site by Radken. It holds several comics, each with its own page.

| Where | What it is |
| --- | --- |
| `index.html` | Home page: all the comics, and the latest issues |
| `hearts-and-company/` | The Hearts & Company page, and `issues.js`, its list of issues |
| `comics/NNN/` | The Hearts & Company art |
| `shared/` | The Radken look (`radken.css`) and the reader (`reader.js`) every comic uses |

**The issue list is no longer in the home page's `index.html`.** It is in `hearts-and-company/issues.js`.

## Add an issue to Hearts & Company

1. Export the pages in order, cover first, as optimized portrait WebP files.
2. Put them in `comics/NNN/` as `page-01.webp`, `page-02.webp` and so on.
3. Add one line to the end of `issues` in `hearts-and-company/issues.js`, for example
   `{number:61, title:"The Title", season:6, pages:10}`. A new season also needs a one-line summary in `seasons`.
4. Run `python3 tools/make_covers.py` to make the small library cover.
5. Run `node tests/check_issues.mjs` to confirm the list matches the art.

The home page, library and reader update themselves from that one line.

## Add a new comic

1. Copy the `hearts-and-company` folder and name it after the new comic, for example `new-comic`.
2. In its `issues.js`, set `name`, `slug` (the folder name), `art` (for example `new-comic/issues/`), a new `progressKey`, and its seasons and issues. Put the art in that `art` folder, as `NNN/page-01.webp`.
3. In its `index.html`, change the text, pictures, cast and the colours at the top.
4. In the home page, add its `issues.js` next to the existing one, and replace the "Next comic on the drawing board" panel with its own.

## Check it locally

```sh
python3 -m http.server 8000
node tests/check_issues.mjs
python3 tests/reader_smoke.py
```

Links from before the site held several comics (`/#issue-7`) still open the right Hearts & Company issue.
