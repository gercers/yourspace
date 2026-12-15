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

## Admin design studio (added)
- Open a customer account in Admin dashboard, then choose **Experience + NFC Studio**.
- Landing intro templates: Soft fade, Focus zoom, Split curtain. Optional short sound cue can be enabled; browsers may block sound until a user gesture.
- NFC artwork templates: Aurora gradient, Minimal monochrome, Orbit glow. Edit front title/subtitle, back title/message, background and accent colors.
- NFC preview shows both sides. The NFC chip still stores the customer's page URL; artwork is a visual/print design and does not write the chip.
- Studio settings are saved per customer profile. Only admin API routes can change them; customer profile saves preserve these settings and cannot overwrite them.
