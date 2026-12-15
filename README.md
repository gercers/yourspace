# YourSpace NFC (Netlify)

Customer pages live at  https://YOURDOMAIN/username   <- this link goes on the NFC card.
Admin + customer login at https://YOURDOMAIN/

Stack: static page + 1 Netlify Function (netlify/functions/api.mjs) + Netlify Blobs (built-in database).
No other accounts or services needed.

## Deploy (Git way, recommended)
1. Create a GitHub repo, upload all files of this folder (not node_modules).
2. Netlify > Add new project > Import from Git > pick repo.
   Build command: leave empty. Publish directory: public (netlify.toml sets it).
3. Project configuration > Environment variables > add:
   ADMIN_PASSWORD = your admin password (long)
   AUTH_SECRET    = random text, 32+ characters (this signs login tokens, keep secret)
   ADMIN_USER     = optional, default "admin"
4. Deploys > Trigger deploy (variables apply to the next deploy).
5. Open the site URL, sign in as admin.

## Deploy (CLI way)
npm i -g netlify-cli
netlify login
netlify init
netlify env:set ADMIN_PASSWORD "your-long-password"
netlify env:set AUTH_SECRET "random-32+-characters"
netlify deploy --prod

## Custom domain
Netlify: Domain management > Add domain. Use this domain for NFC links, never the random netlify.app name.

## Per customer
1. Admin creates account (username = link, e.g. alex -> /alex).
2. Open editor, customize + fill page.
3. Open  https://YOURDOMAIN/alex  on a phone, check it.
4. Write that URL to the NFC card (NTAG213 + NFC Tools app, URL record). Test tap. Lock card.
5. Give customer card + username + password. Customer logs in at https://YOURDOMAIN/ and edits content only.

## Security notes
- Passwords stored hashed (scrypt). Login tokens are signed, expire (admin 1 day, customer 7 days).
- Customers can never change design; server enforces it.
- Server checks and limits all saved data (link types, image size, text length).
- Admin cannot read customer passwords, only reset them.

## Expanded profile editor + Admin design studio
- Customers can edit their introduction, profile photo, cover photo, social links, interest cards, and up to 10 personal-detail cards (work, study, location, languages, hobbies, goals, fun facts, etc.).
- Customers can add up to 6 photo-journal posts with title, caption, date, and image. Photos are resized and compressed before saving.
- Admin can open a customer account and choose **Experience + Design Studio**.
- Admin-only page styles: Glass / premium, Editorial / magazine, Neon / creator; choose standard or wide page width and cover, minimal, or split header layout.
- Admin-only quick color systems: Midnight, Ocean, Rose, Paper, and Forest, plus manual colors and font selection.
- Opening animation templates: Aurora bloom, Orbit portal, and Cinematic reveal; classic fade, zoom, and curtain remain available. Admin can preview the selected effect. Optional short sound cue can be enabled; browsers may block sound until a user gesture.
- NFC artwork templates remain Aurora gradient, Minimal monochrome, and Orbit glow. Edit front title/subtitle, back title/message, background and accent colors.
- NFC preview shows both sides. The NFC chip still stores the customer's page URL; artwork is a visual/print design and does not write the chip.
- Admin-only style, theme, animation, and NFC settings are enforced server-side. Customer profile saves can change personal content and photo posts, but preserve admin-only design settings.


## Admin Experience Studio (expanded)

Admin can configure each public landing intro with Aurora Bloom, Orbit Portal, Cinematic Reveal, or classic transitions. Intro supports a custom uploaded logo/photo, icon or initials, title, subtitle, background, accent, and text colors. Optional sound appears as a tap-to-play control to respect browser autoplay restrictions.

The NFC card studio supports independent front and back templates: Aurora, Mono, Orbit, Editorial, and Holographic. Both sides share editable title/subtitle fields and card background, accent, and text colors. Customer API updates cannot change admin-owned experience, layout, theme, or NFC card design settings.
