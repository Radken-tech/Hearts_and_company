# Hearts & Company

A mobile-friendly comic library following Max, Emma, Kenny, Njoki, Diana, and Neema through everyday adventures in Dar es Salaam and Nairobi.

- Season One: Issues 001–020.
- Season Two: Issues 021–030.
- Season Three: Issues 031–040.
- Season Four: Issues 041–050.
- Season Five: Issues 051–060 (ten pages each).
- Issues are grouped by season. Each cover opens a full-screen reader; an issue without artwork shows as coming soon.

## Read the comic

Open the site's index, choose a cover, and use **Previous** or **Next**. Arrow keys and swipes also turn pages, and tapping a page enlarges it. The last page leads into the next issue. The site remembers where each reader stopped, in their own browser only. A link ending in `#issue-1` opens Issue 001 directly.

## Add a complete issue

1. Export all portrait pages, starting with the cover, as optimized WebP files.
2. Put them in `comics/NNN/` as `page-01.webp` through the last page, using the three-digit issue number.
3. At the end of `index.html`, populate that issue's `pages` array with those relative paths in order. Publish sequentially and only mark an issue ready after all its page files are present.
4. Run `python3 tools/make_covers.py` to make the small library cover (`cover.webp`). If you skip this the site still works, but the library loads the full-size page instead.
5. For a new season, add its one-line summary to `seasons` in `index.html`.
6. Serve the checkout locally to verify the reader before committing:

   ```sh
   python3 -m http.server 8000
   ```

   Open [the local site](http://localhost:8000/) and check the cover, all pages, and the direct issue link.

Published by Radken at https://hearts-and-company.pages.dev/
