# berkoguzz.github.io
All Random Apps Official Website

Static site (HTML/CSS/JS, no server, no tracking). Source of the pages is `site-src/`; generate with `node site-src/build.mjs` (use `--release` to refuse building while required public info is missing). Only public website files belong in this repository: never app source code, keys, `.env`, keystores, user data or internal reports.

Add a new app: append it to `site-src/data/apps.mjs`, add `site-src/content/<id>.mjs`, rebuild.
