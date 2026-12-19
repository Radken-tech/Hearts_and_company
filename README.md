# Hearts & Company

A mobile-friendly comic website for **Hearts & Company**, featuring Max, Romeo, Professor, Chaos, Emma, and their growing circle of friends.

## Current status
- Homepage, character introductions, and a two-season issue library are committed.
- An on-page reader is implemented with previous/next controls.
- Comic art has **not** been uploaded. Issue cards are previews until their pages are available.
- Hosting is deliberately deferred. The repository is the source of truth.

## Add a complete comic issue
1. Export each illustrated comic page as an optimized WebP, PNG, or JPG image. Preserve the intended page order and portrait proportions.
2. Upload images to a folder such as `comics/001/page-01.webp`, `comics/001/page-02.webp`, and so on.
3. In `index.html`, find `const issues = [...]` near the end of the file.
4. For that issue, populate `pages` with image paths in reading order:
   ```js
   {number:1,title:"The Interview Day",season:1,pages:[
     "comics/001/page-01.webp",
     "comics/001/page-02.webp"
   ]}
   ```
5. Commit the changes. The issue's button changes from **Preview issue** to **Read issue**, and the reader shows the images.

Do not add an issue as published until its artwork is actually uploaded. Existing entries are a small preview, not a claim that the full archive is online.

## Publishing later
This is a static site. It can be published with GitHub Pages or Cloudflare Pages later, without requiring a backend. No hosting configuration has been enabled yet.

## Project boundaries
This repository is separate from Radken and other projects. Avoid uploading private information or artwork without publication rights.
