# Radken Comics

Live at **https://radken-comics.pages.dev**. Publish by pushing to the `main` branch; the old `radken-comics` branch is no longer used. The old addresses forward to the new one.

A free, mobile-friendly comics site by Radken. It holds several comics, each with its own page.

| Where | What it is |
| --- | --- |
| `index.html` | Home page: all the comics, and the latest issues |
| `hearts-and-company/` | The Hearts & Company page, and `issues.js`, its list of issues |
| `comics/NNN/` | The Hearts & Company art |
| `stats/` | Kenny's private visitor dashboard |
| `functions/api/` | The visit counter and the dashboard's numbers (run on Cloudflare) |
| `shared/` | The Radken look (`radken.css`) and the reader (`reader.js`) every comic uses |

**The issue list is no longer in the home page's `index.html`.** It is in `hearts-and-company/issues.js`.

## Add an issue to Hearts & Company

1. Export the pages in order, cover first, as optimized portrait WebP files.
2. Put them in `comics/NNN/` as `page-01.webp`, `page-02.webp` and so on.
3. Add one line to the end of `issues` in `hearts-and-company/issues.js`, for example
   `{number:61, title:"The Title", season:6, pages:10}`. A new season also needs a one-line summary in `seasons`.
4. Run `python3 tools/make_covers.py` to make the small library cover.
5. Run `node tests/check_issues.mjs` to confirm the list matches the art.

The home page, library, reader and PDF download update themselves from that one line.

## Add a new comic

1. Copy the `hearts-and-company` folder and name it after the new comic, for example `new-comic`.
2. In its `issues.js`, set `name`, `slug` (the folder name), `art` (for example `new-comic/issues/`), a new `progressKey`, and its seasons and issues. Put the art in that `art` folder, as `NNN/page-01.webp`.
3. In its `index.html`, change the text, pictures, cast and the colours at the top.
4. In its `issues.js`, fill in `home`: a short pitch, three cover numbers, card colours, and one or two pictures for the big panel.
5. In the home page, add its `issues.js` next to the others. Its card, panel picture and latest issues then appear by themselves, with the same space as every other comic.

## Visitor counting

`shared/count.js` counts visits. **Keep it as the last script on every public page**, including new comics. The numbers are saved in the Cloudflare D1 database `radken-comics-visits`, connected to the Pages project as `DB`, and shown at `/stats/`, which needs a private key. A new comic's `issues.js` should also be added to `stats/index.html` so its titles show there.

## Check it locally

```sh
python3 -m http.server 8000
node tests/check_issues.mjs
python3 tests/reader_smoke.py
```

Links from before the site held several comics (`/#issue-7`) still open the right Hearts & Company issue.
