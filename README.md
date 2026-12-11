# getrearview.app

The Rearview website: one static page, a waitlist privacy page and a 404. No build step, no cookies, no analytics, no third-party requests.

- `index.html`, `privacy/index.html`, `404.html`
- `assets/site.css`, `assets/site.js`, fonts (Newsreader, SIL OFL), icons and the share image (`assets/img/og.png`)
- Hosted on GitHub Pages from `main`, custom domain in `CNAME`.

## The waitlist form

The form posts `{ email, source }` to the address in `<meta name="rv-waitlist">` in `index.html`. While that is empty, the form tells people to email support@getrearview.app instead. The endpoint is the `waitlist` Edge Function in the app repo (`supabase/functions/waitlist`).

## Edit and preview

```bash
python3 -m http.server 8787
```

Then open http://localhost:8787. Push to `main` to publish.
