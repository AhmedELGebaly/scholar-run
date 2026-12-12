# Scholar Run · رحلة المنحة

Live: https://scholar-run.pages.dev · Also on the Simsim scholarships site at /play/

A tiny one button runner game. Jump over the paperwork, catch your visa, fly abroad and graduate.

Plain HTML, CSS and JavaScript. No build step, no dependencies.

## Play
Open the live site, or run it locally:

```
python3 -m http.server 8080
```
then open http://localhost:8080

## Controls
* Desktop: Space or Arrow Up to jump (hold for a higher jump), P to pause, M for sound.
* Phone: tap to jump, hold for a higher jump.
* During the flight: hold to fly higher.

## URL options
* `?lang=ar` or `?lang=en` forces the language (default follows the browser, and the toggle is remembered).
* `?embed=1` hides the page header and footer so the game fills an iframe.

## Embed on another site
```html
<iframe src="https://YOUR-DOMAIN/?embed=1" title="Scholar Run"
        style="width:100%;aspect-ratio:16/9;border:0;border-radius:16px"
        loading="lazy" allow="autoplay; clipboard-write; web-share"></iframe>
```
The game only takes keyboard input after a click or tap inside it, and pauses itself when it scrolls out of view.

## Deploy
Cloudflare Pages, connected to this repo. Every push to `main` deploys.

## Credits
Font: Baloo Bhaijaan 2 by Ek Type, SIL Open Font License 1.1 (self hosted in `fonts/`).
