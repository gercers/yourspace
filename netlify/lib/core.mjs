import crypto from "node:crypto";

const USER_RE = /^[a-z0-9_-]{3,24}$/;
const RESERVED = new Set(["admin", "api", "login", "edit", "index", "assets", "static", "favicon", "robots", "www"]);
const MAX_IMG = 700_000;
const DEF_THEME = { bg: "#101116", panel: "#1d1f29", ink: "#f5f4fa", muted: "#a6a8b5", accent: "#c0adff", cover: "#69528e", font: 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif' };
const FONTS = [DEF_THEME.font, "Arial,Helvetica,sans-serif", "Georgia,serif", '"Trebuchet MS",sans-serif', '"Courier New",monospace'];

/* ---------- crypto ---------- */
export function sign(payload, secret) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  return body + "." + sig;
}
export function verify(token, secret) {
  if (!token || typeof token !== "string") return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const exp = crypto.createHmac("sha256", secret).update(body).digest("base64url");
  const a = Buffer.from(sig), b = Buffer.from(exp);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp && p.exp > Date.now() / 1000 ? p : null;
  } catch { return null; }
}
const hashPw = (pw, salt = crypto.randomBytes(16).toString("hex")) => ({ salt, hash: crypto.scryptSync(pw, salt, 64).toString("hex") });
function checkPw(pw, salt, hash) {
  const h = crypto.scryptSync(pw, salt, 64), e = Buffer.from(hash, "hex");
  return h.length === e.length && crypto.timingSafeEqual(h, e);
}
const safeEq = (a, b) => crypto.timingSafeEqual(crypto.createHash("sha256").update(String(a)).digest(), crypto.createHash("sha256").update(String(b)).digest());

/* ---------- sanitizing (never trust the browser) ---------- */
const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const img = (v) => (typeof v === "string" && /^data:image\/(jpeg|png|webp|gif);base64,/.test(v) && v.length <= MAX_IMG ? v : "");
const color = (v, d) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d);
function url(v) {
  v = str(v, 500).trim();
  if (!v) return "";
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = "https://" + v;
  try { const u = new URL(v); return ["http:", "https:"].includes(u.protocol) ? u.href : ""; } catch { return ""; }
}
export function cleanTheme(t, d = DEF_THEME) {
  t = t && typeof t === "object" ? t : {};
  return { bg: color(t.bg, d.bg), panel: color(t.panel, d.panel), ink: color(t.ink, d.ink), muted: color(t.muted, d.muted), accent: color(t.accent, d.accent), cover: color(t.cover, d.cover), font: FONTS.includes(t.font) ? t.font : d.font };
}
export function blankProfile(name, theme = DEF_THEME) {
  return {
    name: str(name, 80), role: "Creative mind · Digital creator", bio: "A short introduction goes here. Tell people what you do and what you love.",
    status: "Open to new connections", about: "This is your space to share your story in your own words.", chips: ["Creative", "Curious", "Always learning"],
    avatar: "", cover: "", email: "",
    features: [{ t: "Creative projects", d: "Ideas, experiments, and things I love making." }, { t: "Music", d: "Soundtrack to everyday life." }, { t: "Exploring", d: "New places and new perspectives." }],
    details: [{ label: "What I do", value: "Add your work, study, or passion." }, { label: "Currently into", value: "Add hobbies, interests, or current goals." }, { label: "A fun fact", value: "Share something people might not guess." }],
    feed: [],
    design: { style: "glass", width: "standard", hero: "cover" },
    socials: [{ name: "Facebook", url: "https://facebook.com/yourname", caption: "Follow along", image: "" }, { name: "Instagram", url: "https://instagram.com/yourname", caption: "Life in frames", image: "" }, { name: "TikTok", url: "https://tiktok.com/@yourname", caption: "Watch more", image: "" }],
    theme: cleanTheme(theme),
    experience: { animation: "aurora", sound: false, title: str(name, 60), subtitle: "A LITTLE SPACE ABOUT ME", icon: "✦", logo: "", background: "#090a13", accent: "#b9a2ff", textColor: "#ffffff" },
    cardDesign: { template: "aurora", frontTemplate: "aurora", backTemplate: "mono", frontTitle: str(name, 40), frontSubtitle: "TAP TO CONNECT", backTitle: "YOURSPACE", backText: "Scan or tap to open my page", background: "#171827", accent: "#b9a2ff", textColor: "#ffffff" },
  };
}
export function cleanContent(p, existing) {
  p = p && typeof p === "object" ? p : {};
  const feats = Array.isArray(p.features) ? p.features : [];
  const details = Array.isArray(p.details) ? p.details : [];
  const feed = Array.isArray(p.feed) ? p.feed : [];
  return {
    name: str(p.name, 80), role: str(p.role, 120), bio: str(p.bio, 400), status: str(p.status, 80), about: str(p.about, 1200),
    chips: (Array.isArray(p.chips) ? p.chips : []).slice(0, 8).map((c) => str(c, 30)).filter(Boolean),
    avatar: img(p.avatar), cover: img(p.cover), email: /^[^\s@<>"]{1,64}@[^\s@<>"]{1,200}$/.test(str(p.email, 120)) ? str(p.email, 120) : "",
    features: feats.slice(0, 6).map((f) => ({ t: str(f?.t, 60), d: str(f?.d, 200) })),
    details: details.slice(0, 10).map((d) => ({ label: str(d?.label, 40), value: str(d?.value, 180) })).filter((d) => d.label || d.value),
    feed: feed.slice(0, 6).map((f) => ({ title: str(f?.title, 70), caption: str(f?.caption, 240), image: img(f?.image), date: str(f?.date, 30) })).filter((f) => f.title || f.caption || f.image),
    socials: (Array.isArray(p.socials) ? p.socials : []).slice(0, 12).map((s) => ({ name: str(s?.name, 40), url: url(s?.url), caption: str(s?.caption, 60), image: img(s?.image) })),
    theme: existing.theme, // customers can never change design
    design: existing.design || { style: "glass", width: "standard", hero: "cover" }, // admin-only layout preserved for customers
    experience: existing.experience || { animation: "fade", sound: false },
    cardDesign: existing.cardDesign || blankProfile(p.name, existing.theme).cardDesign, // admin-only design preserved for customers
  };
}

/* ---------- API ---------- */
export function createHandler({ store, env }) {
  const secret = env.AUTH_SECRET, adminUser = env.ADMIN_USER || "admin", adminPass = env.ADMIN_PASSWORD;
  const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  const err = (m, s = 400) => json({ error: m }, s);
  const getAcct = (u) => store.get("acct:" + u, { type: "json" });
  const putAcct = (a) => store.setJSON("acct:" + a.username, a);
  const getTheme = async () => cleanTheme(await store.get("theme", { type: "json" }));
  const token = (role, user, ttl) => sign({ role, user, exp: Math.floor(Date.now() / 1000) + ttl }, secret);

  return async function handle(req) {
    if (!secret || secret.length < 16 || !adminPass) return err("Server not configured: set AUTH_SECRET (16+ chars) and ADMIN_PASSWORD in Netlify environment variables.", 500);
    const path = new URL(req.url).pathname.replace(/^\/api/, "") || "/";
    const m = req.method;
    let body = null;
    if (m === "POST" || m === "PUT") { try { body = await req.json(); } catch { return err("Bad JSON"); } }
    let r;

    if (m === "GET" && (r = path.match(/^\/public\/([a-z0-9_-]+)$/))) {
      const a = await getAcct(r[1]);
      return a ? json({ profile: a.profile }) : err("Not found", 404);
    }

    if (m === "POST" && path === "/login") {
      const u = str(body?.username, 40).trim().toLowerCase(), p = str(body?.password, 200);
      if (u === adminUser.toLowerCase() && safeEq(p, adminPass)) return json({ token: token("admin", u, 86400), role: "admin", user: u });
      const a = USER_RE.test(u) ? await getAcct(u) : null;
      const ok = a ? checkPw(p, a.salt, a.hash) : (checkPw(p, "00", "00".repeat(64)), false);
      if (!ok) { await new Promise((x) => setTimeout(x, 400)); return err("Incorrect username or password.", 401); }
      return json({ token: token("customer", u, 7 * 86400), role: "customer", user: u });
    }

    const auth = verify((req.headers.get("authorization") || "").replace(/^Bearer /, ""), secret);
    if (!auth) return err("Not signed in", 401);

    if (path === "/me") {
      if (auth.role !== "customer") return err("Forbidden", 403);
      const a = await getAcct(auth.user);
      if (!a) return err("Account no longer exists", 401);
      if (m === "GET") return json({ username: a.username, profile: a.profile });
      if (m === "PUT") { a.profile = cleanContent(body?.profile, a.profile); await putAcct(a); return json({ profile: a.profile }); }
      return err("Method not allowed", 405);
    }

    if (auth.role !== "admin") return err("Forbidden", 403);

    if (path === "/theme") {
      if (m === "GET") return json({ theme: await getTheme() });
      if (m === "PUT") {
        const t = cleanTheme(body?.theme);
        await store.setJSON("theme", t);
        const { blobs } = await store.list({ prefix: "acct:" });
        for (const b of blobs) { const a = await store.get(b.key, { type: "json" }); if (a) { a.profile.theme = t; await putAcct(a); } }
        return json({ theme: t });
      }
    }

    if (path === "/accounts") {
      if (m === "GET") {
        const { blobs } = await store.list({ prefix: "acct:" });
        const list = [];
        for (const b of blobs) { const a = await store.get(b.key, { type: "json" }); if (a) list.push({ username: a.username, name: a.profile.name }); }
        return json({ accounts: list.sort((x, y) => x.username.localeCompare(y.username)) });
      }
      if (m === "POST") {
        const name = str(body?.name, 80).trim(), u = str(body?.username, 40).trim().toLowerCase(), pw = str(body?.password, 200);
        if (!name) return err("Name required");
        if (!USER_RE.test(u)) return err("Username: 3-24 chars, a-z 0-9 _ -");
        if (RESERVED.has(u) || u === adminUser.toLowerCase()) return err("That username is reserved");
        if (pw.length < 6) return err("Password must be at least 6 characters");
        if (await getAcct(u)) return err("Username already exists", 409);
        const { salt, hash } = hashPw(pw);
        await putAcct({ username: u, salt, hash, profile: blankProfile(name, await getTheme()) });
        return json({ username: u }, 201);
      }
    }

    if ((r = path.match(/^\/accounts\/([a-z0-9_-]+)(\/password)?$/))) {
      const a = await getAcct(r[1]);
      if (!a) return err("Not found", 404);
      if (r[2]) {
        if (m !== "POST") return err("Method not allowed", 405);
        const pw = str(body?.password, 200);
        if (pw.length < 6) return err("Password must be at least 6 characters");
        Object.assign(a, hashPw(pw)); await putAcct(a); return json({ ok: true });
      }
      if (m === "GET") return json({ username: a.username, profile: a.profile });
      if (m === "PUT") {
        const theme = cleanTheme(body?.profile?.theme, a.profile.theme);
        const old = a.profile;
        const rawExperience = body?.profile?.experience || old.experience || {};
        const experience = {
          animation: ["fade", "zoom", "curtain", "aurora", "orbit", "cinematic", "none"].includes(rawExperience.animation) ? rawExperience.animation : "aurora",
          sound: rawExperience.sound === true,
          title: str(rawExperience.title, 60) || old.name,
          subtitle: str(rawExperience.subtitle, 100),
          icon: str(rawExperience.icon, 12) || "✦",
          logo: img(rawExperience.logo),
          background: color(rawExperience.background, "#090a13"),
          accent: color(rawExperience.accent, "#b9a2ff"),
          textColor: color(rawExperience.textColor, "#ffffff"),
        };
        const rawDesign = body?.profile?.design || old.design || {};
        const design = { style: ["glass", "editorial", "neon"].includes(rawDesign.style) ? rawDesign.style : "glass", width: ["standard", "wide"].includes(rawDesign.width) ? rawDesign.width : "standard", hero: ["cover", "minimal", "split"].includes(rawDesign.hero) ? rawDesign.hero : "cover" };
        const cd = body?.profile?.cardDesign || old.cardDesign || {};
        const validCardTemplates = ["aurora", "mono", "orbit", "editorial", "holo"];
        const legacyTemplate = validCardTemplates.includes(cd.template) ? cd.template : "aurora";
        const frontTemplate = validCardTemplates.includes(cd.frontTemplate) ? cd.frontTemplate : legacyTemplate;
        const backTemplate = validCardTemplates.includes(cd.backTemplate) ? cd.backTemplate : (legacyTemplate === "aurora" ? "mono" : legacyTemplate);
        const cardDesign = { template: legacyTemplate, frontTemplate, backTemplate, frontTitle: str(cd.frontTitle, 40) || old.name, frontSubtitle: str(cd.frontSubtitle, 50), backTitle: str(cd.backTitle, 40), backText: str(cd.backText, 100), background: color(cd.background, "#171827"), accent: color(cd.accent, "#b9a2ff"), textColor: color(cd.textColor, "#ffffff") };
        a.profile = { ...cleanContent(body?.profile, a.profile), theme, design, experience, cardDesign };
        await putAcct(a); return json({ profile: a.profile });
      }
      if (m === "DELETE") { await store.delete("acct:" + a.username); return json({ ok: true }); }
    }
    return err("Not found", 404);
  };
}
