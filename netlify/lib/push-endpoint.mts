// A push subscription holds an address that this server will later send requests to, so it must belong to a browser's push service.
// Anything else is refused: otherwise a stranger could have the server call an address of their choice.
const HOSTS = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^([\w-]+\.)*push\.apple\.com$/, /^([\w-]+\.)+notify\.windows\.com$/];
export const isPushEndpoint = (v: unknown): v is string => {
  if (typeof v !== "string" || v.length > 2048) return false;
  try { const u = new URL(v); return u.protocol === "https:" && !u.port && !u.username && !u.password && HOSTS.some(h => h.test(u.hostname)); }
  catch { return false; }
};
