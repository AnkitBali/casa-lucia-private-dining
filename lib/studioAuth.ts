// Simple username/password gate in front of /studio.
// Credentials live in env vars (never in the repo, which is public):
//   STUDIO_USERNAME, STUDIO_PASSWORD, STUDIO_SESSION_SECRET
// Uses Web Crypto only, so it runs in proxy.ts and in Server Actions alike.

export const STUDIO_COOKIE = "casa-lucia-studio";
export const STUDIO_SESSION_HOURS = 8;

const username = () => process.env.STUDIO_USERNAME ?? "";
const password = () => process.env.STUDIO_PASSWORD ?? "";
const secret = () => process.env.STUDIO_SESSION_SECRET ?? "";

export const studioAuthConfigured = () => Boolean(username() && password() && secret());

const enc = new TextEncoder();

async function hmac(data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compares two strings without leaking where they differ: both are hashed to equal length first. */
async function safeEqual(a: string, b: string) {
  const [x, y] = await Promise.all([hmac(`cmp:${a}`), hmac(`cmp:${b}`)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

export async function checkCredentials(user: string, pass: string) {
  if (!studioAuthConfigured()) return false;
  const [u, p] = await Promise.all([safeEqual(user, username()), safeEqual(pass, password())]);
  return u && p;
}

/** Session cookie value: "<expiry>.<signature>". Changing the password or secret signs everyone out. */
export async function createSession() {
  const expires = Date.now() + STUDIO_SESSION_HOURS * 3600 * 1000;
  return `${expires}.${await hmac(`session:${expires}:${username()}:${password()}`)}`;
}

export async function isValidSession(value: string | undefined) {
  if (!value || !studioAuthConfigured()) return false;
  const [expires, sig] = value.split(".");
  if (!expires || !sig || Number(expires) < Date.now()) return false;
  return safeEqual(sig, await hmac(`session:${expires}:${username()}:${password()}`));
}
