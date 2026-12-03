// TEMPORARY (removed before merge): live sign-up and sign-in with Resend's test address.
// The code never appears in clear text: it arrives encrypted to a key made in this run.
import { generateKeyPairSync, privateDecrypt, constants } from "node:crypto";
import assert from "node:assert/strict";
const BASE = "https://www.rlgo.net";
const EMAIL = "delivered@resend.dev";
const { GH_TOKEN, REPO, PR } = process.env;
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const gh = (path, init) =>
  fetch(`https://api.github.com/repos/${REPO}/${path}`, {
    ...init,
    headers: { authorization: `Bearer ${GH_TOKEN}`, accept: "application/vnd.github+json" },
  }).then((r) => r.json());
const comment = (body) => gh(`issues/${PR}/comments`, { method: "POST", body: JSON.stringify({ body }) });
let cookie = "";
const api = async (path, body) => {
  const r = await fetch(`${BASE}/api/auth/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      origin: BASE,
      "sec-fetch-site": "same-origin",
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const set = r.headers.getSetCookie().find((c) => c.startsWith("__Host-grok-auth.session_token="));
  if (set) cookie = set.split(";")[0];
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: r.status, json, text: text.slice(0, 200), set };
};
async function waitCode(round, since) {
  const { id } = await comment(`AUTHTEST round ${round} PUBKEY ${publicKey.export({ type: "spki", format: "der" }).toString("base64")}`);
  assert.ok(id, "could not post the key");
  for (let i = 0; i < 90; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const list = await gh(`issues/${PR}/comments?per_page=100&since=${since}`);
    const hit = list.find((c) => c.author_association === "OWNER" && c.body.startsWith(`CODE ${round} `));
    if (hit) {
      return privateDecrypt(
        { key: privateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" },
        Buffer.from(hit.body.split(" ")[2].trim(), "base64"),
      ).toString();
    }
  }
  throw new Error("no code received");
}
const status = await api("rl-email/status");
console.log("status", status.status, status.text);
assert.equal(status.json?.available, true);
for (const round of [1, 2]) {
  cookie = "";
  const since = new Date().toISOString();
  const sent = await api("rl-email/send", { email: EMAIL, lang: "en" });
  console.log(`round ${round} send`, sent.status, sent.text);
  assert.equal(sent.status, 200);
  const code = await waitCode(round, since);
  const wrong = code === "000000" ? "111111" : "000000";
  const bad = await api("rl-email/verify", { email: EMAIL, code: wrong, name: "RL automated test" });
  console.log(`round ${round} wrong code rejected`, bad.status);
  assert.equal(bad.status, 400);
  assert.equal(bad.set, undefined);
  const ok = await api("rl-email/verify", { email: EMAIL, code, name: "RL automated test" });
  console.log(`round ${round} verify`, ok.status, "cookie", Boolean(ok.set));
  assert.equal(ok.status, 200);
  const session = await api("get-session");
  console.log(`round ${round} session`, session.status, session.json?.user?.email);
  assert.equal(session.json?.user?.email, EMAIL);
  const out = await api("sign-out", {});
  console.log(`round ${round} sign-out`, out.status);
  assert.equal(out.status, 200);
  const after = await api("get-session");
  console.log(`round ${round} after sign-out`, after.status, after.json?.user ?? null);
  assert.ok(!after.json?.user);
  if (round === 1) await new Promise((r) => setTimeout(r, 35000));
}
console.log("AUTH LIVE TEST PASSED");
