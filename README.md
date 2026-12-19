# Hearts & Company

A mobile-friendly comic library following Max, Emma, Kenny, Njoki, Diana, and Neema through everyday adventures in Dar es Salaam and Nairobi.

- Season One: Issues 001–020.
- Season Two: Issues 021–030.
- Season Three: Issues 031–040.
- Season Four: Issues 041–050.
- Published issue cards show their cover art and open a four-page reader. Unpublished issues appear as previews without artwork.

## Read the comic

Open the site's index, choose **Read issue**, and use **Previous** or **Next**. Arrow keys also turn pages. A link ending in `#issue-1` opens Issue 001 directly.

## Add a complete issue

1. Export all four portrait pages, starting with the cover, as optimized WebP files.
2. Put them in `comics/NNN/` as `page-01.webp` through `page-04.webp`, using the three-digit issue number.
3. At the end of `index.html`, populate that issue's `pages` array with those four relative paths in order. Publish sequentially and only mark an issue ready after its four files are present.
4. Serve the checkout locally to verify the reader before committing:

   ```sh
   python3 -m http.server 8000
   ```

   Open [the local site](http://localhost:8000/) and check the cover, all four pages, and the direct issue link.

This repository is separate from Radken and other projects.
