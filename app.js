(() => {
"use strict";
const D = window.BJB, G = window.BJB_GUIDES || {}, MAPS = D.maps;
// If the illustrations file has not loaded (old cached copy), fall back to plain colour panels instead of failing.
const PICS = window.BJB_PICS || {}, PIC = window.BJB_PIC || (() => "");
// Photo credit text for a picture key, linking to its Wikimedia Commons page.
const credit = k => PICS[k] ? `<a href="${esc(PICS[k].page)}" target="_blank" rel="noopener">Photo: ${esc(PICS[k].author.replace(/\s*\(talk\)/, ""))}, ${esc(PICS[k].license)}</a>` : "";
// srcset includes the 2560 and 3840 (4K) versions when the original photo is that large.
const srcset = k => [800, 1600, ...((PICS[k] && PICS[k].big) || [])].map(w => `${PIC(k, w)} ${w}w`).join(", ");
const photo = (k, alt = "", cls = "", eager = false, sizes = "100vw") => PICS[k] ? `<img class="${cls}" src="${PIC(k, 1600)}" srcset="${srcset(k)}" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : "";
window.BJB_SRCSET = srcset; window.BJB_CREDIT = credit;
// Buildings that have a photo.
const BLD_PIC = { "Gilman Hall": "gilman", "Mason Hall": "mason", "Maryland Hall": "maryland", "Mudd Hall": "mudd", "Mergenthaler Hall": "mergenthaler", "Malone Hall": "malone",
  "Brody Learning Commons": "brody", "Homewood Museum": "museum", "Levering Hall": "levering", "Shriver Hall": "shriver", "Hackerman Hall": "decker" };
// One photo for each section of the app.
const SEC_PIC = { academics: ["gilman-tower", "Gilman Hall's clock tower"], move: ["penn", "Baltimore Penn Station"], food: ["levering", "Levering Plaza toward Gilman Hall"],
  fun: ["shriver", "Shriver Hall"], health: ["north-gate", "The tree-lined North Gate path"], services: ["maryland", "Maryland Hall in the snow"],
  map: ["decker", "Hackerman, Malone and Mason halls on the Decker Quad"], guides: ["peabody-library", "The George Peabody Library"] };
const HOURS = window.BJB_HOURS || { status: () => ({ known: false, text: "Check hours" }), week: () => [] };
const CANVAS = window.BJB_CANVAS, IMPORT = window.BJB_IMPORT, LIVE = window.BJB_LIVE;
D.places = D.places || []; D.contact = D.contact || "sfnu1@jh.edu"; D.reviewed = D.reviewed || "";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const strip = s => String(s).replace(/<[^>]+>/g, "");
const DAY = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const monthLabel = ym => { const [y, m] = String(ym || "").split("-").map(Number); return y && m ? `${MONTHS[m - 1]} ${y}` : ""; };
const reportHref = title => `mailto:${D.contact}?subject=${encodeURIComponent(`Blue Jay Buddy: problem with "${title}"`)}&body=${encodeURIComponent(`What is wrong (broken link, wrong number, out of date)?\n\n\nPage: ${location.href}`)}`;

/* ================= storage (this device only) ================= */
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k){ try { localStorage.removeItem(k); } catch {} },
};

/* ================= icons ================= */
// Icons: Lucide (ISC license, lucide.dev).
const ICON = {
  academics:'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" /> <path d="M22 10v6" /> <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />',
  apple:'<path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z" /> <path d="M10 2c1 .5 2 2 2 5" />',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /> <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />',
  book:'<path d="M12 7v14" /> <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />',
  cal:'<path d="M8 2v4" /> <path d="M16 2v4" /> <rect width="18" height="18" x="3" y="4" rx="2" /> <path d="M3 10h18" />',
  calc:'<rect width="16" height="20" x="4" y="2" rx="2" /> <line x1="8" x2="16" y1="6" y2="6" /> <line x1="16" x2="16" y1="14" y2="18" /> <path d="M16 10h.01" /> <path d="M12 10h.01" /> <path d="M8 10h.01" /> <path d="M12 14h.01" /> <path d="M8 14h.01" /> <path d="M12 18h.01" /> <path d="M8 18h.01" />',
  calplus:'<path d="M8 2v4" /> <path d="M16 2v4" /> <path d="M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8" /> <path d="M3 10h18" /> <path d="M16 19h6" /> <path d="M19 16v6" />',
  camera:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" /> <circle cx="12" cy="13" r="3" />',
  check:'<path d="M20 6 9 17l-5-5" />',
  chev:'<path d="m9 18 6-6-6-6" />',
  clock:'<circle cx="12" cy="12" r="10" /> <polyline points="12 6 12 12 16 14" />',
  close:'<path d="M18 6 6 18" /> <path d="m6 6 12 12" />',
  copy:'<rect width="14" height="14" x="8" y="8" rx="2" ry="2" /> <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
  download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /> <polyline points="7 10 12 15 17 10" /> <line x1="12" x2="12" y1="15" y2="3" />',
  edit:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /> <path d="m15 5 4 4" />',
  food:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /> <path d="M7 2v20" /> <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />',
  fun:'<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" /> <path d="M13 5v2" /> <path d="M13 17v2" /> <path d="M13 11v2" />',
  guide:'<path d="m3 17 2 2 4-4" /> <path d="m3 7 2 2 4-4" /> <path d="M13 6h8" /> <path d="M13 12h8" /> <path d="M13 18h8" />',
  health:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /> <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />',
  link:'<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /> <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />',
  map:'<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" /> <path d="M15 5.764v15" /> <path d="M9 3.236v15" />',
  moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />',
  move:'<path d="M8 6v6" /> <path d="M15 6v6" /> <path d="M2 12h19.6" /> <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3" /> <circle cx="7" cy="18" r="2" /> <path d="M9 18h5" /> <circle cx="16" cy="18" r="2" />',
  open:'<path d="M7 7h10v10" /> <path d="M7 17 17 7" />',
  phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />',
  pizza:'<path d="m12 14-1 1" /> <path d="m13.75 18.25-1.25 1.42" /> <path d="M17.775 5.654a15.68 15.68 0 0 0-12.121 12.12" /> <path d="M18.8 9.3a1 1 0 0 0 2.1 7.7" /> <path d="M21.964 20.732a1 1 0 0 1-1.232 1.232l-18-5a1 1 0 0 1-.695-1.232A19.68 19.68 0 0 1 15.732 2.037a1 1 0 0 1 1.232.695z" />',
  play:'<polygon points="6 3 20 12 6 21 6 3" />',
  plus:'<path d="M5 12h14" /> <path d="M12 5v14" />',
  rain:'<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" /> <path d="M16 14v6" /> <path d="M8 14v6" /> <path d="M12 16v6" />',
  refresh:'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /> <path d="M21 3v5h-5" /> <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /> <path d="M8 16H3v5" />',
  safety:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />',
  services:'<path d="M16 10h2" /> <path d="M16 14h2" /> <path d="M6.17 15a3 3 0 0 1 5.66 0" /> <circle cx="9" cy="11" r="2" /> <rect x="2" y="5" width="20" height="14" rx="2" />',
  shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /> <path d="m9 12 2 2 4-4" />',
  sparkle:'<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /> <path d="M20 3v4" /> <path d="M22 5h-4" /> <path d="M4 17v2" /> <path d="M5 18H3" />',
  star:'<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />',
  sun:'<circle cx="12" cy="12" r="4" /> <path d="M12 2v2" /> <path d="M12 20v2" /> <path d="m4.93 4.93 1.41 1.41" /> <path d="m17.66 17.66 1.41 1.41" /> <path d="M2 12h2" /> <path d="M20 12h2" /> <path d="m6.34 17.66-1.41 1.41" /> <path d="m19.07 4.93-1.41 1.41" />',
  trash:'<path d="M3 6h18" /> <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /> <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /> <line x1="10" x2="10" y1="11" y2="17" /> <line x1="14" x2="14" y1="11" y2="17" />',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /> <polyline points="17 8 12 3 7 8" /> <line x1="12" x2="12" y1="3" y2="15" />',
  video:'<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" /> <rect x="2" y="6" width="14" height="12" rx="2" />',
  walk:'<path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z" /> <path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z" /> <path d="M16 17h4" /> <path d="M4 13h4" />',
  building:'<line x1="3" x2="21" y1="22" y2="22" /> <line x1="6" x2="6" y1="18" y2="11" /> <line x1="10" x2="10" y1="18" y2="11" /> <line x1="14" x2="14" y1="18" y2="11" /> <line x1="18" x2="18" y1="18" y2="11" /> <polygon points="12 2 20 7 4 7" />',
  search:'<circle cx="11" cy="11" r="8" /> <path d="m21 21-4.3-4.3" />',
  home:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /> <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',
  alert:'<path d="M7 18v-6a5 5 0 1 1 10 0v6" /> <path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z" /> <path d="M21 12h1" /> <path d="M18.5 4.5 18 5" /> <path d="M2 12h1" /> <path d="M12 2v1" /> <path d="m4.929 4.929.707.707" /> <path d="M12 12v6" />',
  info:'<circle cx="12" cy="12" r="10" /> <path d="M12 16v-4" /> <path d="M12 8h.01" />',
  wifi:'<path d="M12 20h.01" /> <path d="M2 8.82a15 15 0 0 1 20 0" /> <path d="M5 12.859a10 10 0 0 1 14 0" /> <path d="M8.5 16.429a5 5 0 0 1 7 0" />',
  printer:'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /> <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" /> <rect x="6" y="14" width="12" height="8" rx="1" />',
  dumbbell:'<path d="M14.4 14.4 9.6 9.6" /> <path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z" /> <path d="m21.5 21.5-1.4-1.4" /> <path d="M3.9 3.9 2.5 2.5" /> <path d="M6.404 12.768a2 2 0 1 1-2.829-2.829l1.768-1.767a2 2 0 1 1-2.828-2.829l2.828-2.828a2 2 0 1 1 2.829 2.828l1.767-1.768a2 2 0 1 1 2.829 2.829z" />',
  cloud:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />',
  snow:'<line x1="2" x2="22" y1="12" y2="12" /> <line x1="12" x2="12" y1="2" y2="22" /> <path d="m20 16-4-4 4-4" /> <path d="m4 8 4 4-4 4" /> <path d="m16 4-4 4-4-4" /> <path d="m8 20 4-4 4 4" />',
  arrow:'<path d="M5 12h14" /> <path d="m12 5 7 7-7 7" />',
  mapPin:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /> <circle cx="12" cy="10" r="3" />',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /> <circle cx="9" cy="7" r="4" /> <path d="M22 21v-2a4 4 0 0 0-3-3.87" /> <path d="M16 3.13a4 4 0 0 1 0 7.75" />',
  heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />'
};
const svg = (name, attrs = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${attrs}>${ICON[name]}</svg>`;
const telOf = p => "tel:" + p.replace(/\D/g, "");
const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : (u ? "https://" + u : "");

/* ================= state ================= */
let profile = store.get("bjb-profile", null);
let favs = new Set(store.get("bjb-favs", []));
let doneSet = new Set(store.get("bjb-done", []));
let classes = store.get("bjb-classes", null);
if (classes === null) classes = [
  {id:1,name:"Data Structures",mode:"inperson",days:[1,3],start:"10:30",end:"11:45",bldg:"Malone Hall",room:"228",ex:true},
  {id:2,name:"Applied Statistics",mode:"online",days:[2,4],start:"13:30",end:"14:45",link:"",ex:true},
];
classes.forEach(c => { if (!c.mode) c.mode = "inperson"; });
const realClasses = () => classes.filter(c => !c.ex);
const saveClasses = () => store.set("bjb-classes", classes);
const where = c => c.mode === "online" ? "Online" : `${c.bldg}${c.room ? ", room " + c.room : ""}${c.mode === "hybrid" ? " · hybrid" : ""}`;

/* Deadlines: Canvas feed items + ones the student adds by hand. Stored only in this browser. */
let due = Object.assign({ feed: "", items: [], manual: [], done: [], last: 0, error: "" }, store.get("bjb-due", {}));
const saveDue = () => { store.set("bjb-due", due); if (typeof syncPushSoon === "function") syncPushSoon(); };
const hasDue = () => !!(due.feed || due.items.length || due.manual.length);
function deadlines(){
  const done = new Set(due.done);
  return [...due.items.filter(i => i.assignment), ...due.manual]
    .map(i => Object.assign({}, i, { isDone: done.has(i.uid) }))
    .sort((a, b) => new Date(a.due) - new Date(b.due));
}
// Not done, due from 2 days ago up to `days` days ahead.
const upcoming = (days = 7) => { const now = Date.now(); return deadlines().filter(d => !d.isDone && new Date(d.due) > now - 2 * 864e5 && new Date(d.due) <= now + days * 864e5); };
function relDue(iso){
  const d = new Date(iso), now = new Date(), diff = d - now, mins = Math.round(diff / 6e4);
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (diff < 0) return { text: mins > -60 ? `${-mins} min ago` : `was due ${d.toLocaleDateString([], { weekday: "short" })} ${time}`, late: true };
  if (mins < 60) return { text: `in ${mins} min`, soon: true };
  const sameDay = d.toDateString() === now.toDateString();
  const tmr = new Date(now); tmr.setDate(now.getDate() + 1);
  if (sameDay) return { text: `today ${time}`, soon: true };
  if (d.toDateString() === tmr.toDateString()) return { text: `tomorrow ${time}`, soon: diff < 864e5 };
  return { text: `${d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })} ${time}` };
}
async function syncCanvas(quiet = true){
  if (!due.feed || !CANVAS) return;
  try {
    const source = due.feed, items = await CANVAS.fetchFeed(source); if (due.feed !== source) return; due.items = items; due.last = Date.now(); due.error = ""; saveDue();
    if (!quiet) toast(`Canvas updated · ${upcoming(7).length} due this week`);
  } catch (e) {
    due.error = e.message; saveDue();
    if (!quiet) toast(e.message);
  }
  if (tab === "home" || tab === "academics") render(true);
}

const validTabs = ["home", "guides", ...D.sections.map(s => s.id)];
let tab = validTabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";

/* ================= theme, greeting, hero photo ================= */
function applyTheme(){ document.documentElement.setAttribute("data-theme", "dark"); } // the design is dark only
applyTheme(store.get("bjb-theme", null));
$("#themeBtn").addEventListener("click", () => {
  const dark = document.documentElement.getAttribute("data-theme") === "dark" ||
    (!document.documentElement.hasAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);
  const next = dark ? "light" : "dark";
  applyTheme(next); store.set("bjb-theme", next); toast(next === "dark" ? "Dark mode" : "Light mode");
});
function setSky(){
  const now = new Date(), h = now.getHours(), mo = now.getMonth();
  // Hero slideshow: the first photo follows the clock and the season; motion.js plays the rest.
  const first = (h >= 17 || h < 6) ? "quad-dusk" : (mo === 11 || mo <= 1) ? "gilman-snow" : (mo >= 2 && mo <= 4) ? "quad-spring" : "gilman";
  window.BJB_HERO = window.BJB_HERO || { first, slides: [first, ...["decker", "gilman-tower", "harbor-sunset", "mason", "quad-spring", "skyline-night"].filter(k => k !== first && PICS[k])] };
  document.body.dataset.sky = h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "dusk" : "night";
  const g = h < 5 ? "Up late" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 21 ? "Good evening" : "Good night";
  $("#greet").textContent = `${g}${profile?.name ? ", " + profile.name : ""} · ${new Date().toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}`;
}
function heroCta(){
  $("#planBtn").innerHTML = profile ? `${svg("edit")}Edit my plan` : `${svg("sparkle")}Make it mine <span class="tag">1 min</span>`;
  $("#navPlanBtn").textContent = profile ? "My plan" : "Make it mine";
  const now = new Date(), d = now.getDay();
  const todays = classes.filter(c => !c.ex && c.days.includes(d)).length;
  const dueSoon = upcoming(2).length, rec = HOURS.status("rec", now);
  const bits = [];
  if (realClasses().length) bits.push(todays ? `${todays} class${todays > 1 ? "es" : ""} today` : "No classes today");
  if (hasDue()) bits.push(dueSoon ? `${dueSoon} due in the next 2 days` : "Nothing due in the next 2 days");
  if (rec.known) bits.push(`Rec center: ${rec.text.charAt(0).toLowerCase() + rec.text.slice(1)}`);
  $("#heroTitle").innerHTML = profile || realClasses().length ? `Your ${DAY[d]}.` : "Hopkins,<br>made simple.";
  $("#heroSub").textContent = bits.length > 1 ? bits.join(" · ") + "." : "Classes, deadlines, shuttles, food and safety in one place, with step-by-step guides. No login.";
}
$("#credits").innerHTML = Object.keys(PICS).map(k => `<li>${esc(PICS[k].title.replace(/\.jpe?g$/i, ""))}: ${credit(k)}</li>`).join("") + `<li>Icons: Lucide (ISC license). The Blue Jay Buddy mark is original.</li>`;

/* ================= quick actions ================= */
function renderQuick(){
  const Q = [
    {t:"Emergency", u:"tel:4105167777", i:"phone", cls:"sos"},
    {t:"Safety escort", u:"tel:4105164600", i:"walk"},
    {t:"Live shuttles", tab:"move", i:"move"},
    {t:"Night Ride", guide:"bluejay", i:"clock"},
    {t:"What's on today", tab:"fun", i:"fun"},
    {t:"Dining hours", u:"https://studentaffairs.jhu.edu/dining/where-to-eat/", i:"food"},
    {t:"Crisis line 24/7", u:"tel:4105169355", i:"health"},
  ];
  $("#quick").innerHTML = Q.map(q => q.guide
    ? `<button type="button" class="qa" data-guide="${q.guide}"><span class="ic">${svg(q.i)}</span>${esc(q.t)}</button>`
    : q.tab ? `<button type="button" class="qa" data-tab="${q.tab}"><span class="ic">${svg(q.i)}</span>${esc(q.t)}</button>`
    : `<a class="qa ${q.cls||""}" href="${q.u}" ${q.u.startsWith("http")?'target="_blank" rel="noopener"':""}><span class="ic">${svg(q.i)}</span>${esc(q.t)}</a>`).join("");
}

/* ================= helpers ================= */
const fmt = hm => { const [h,m] = hm.split(":").map(Number); return ((h+11)%12+1) + ":" + String(m).padStart(2,"0") + (h>=12?" PM":" AM"); };
const mins = hm => { const [h,m] = hm.split(":").map(Number); return h*60+m; };
const rx = w => new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")})`,"ig");
const highlight = (text, words) => { let out = esc(text); words.forEach(w => { if (w.length > 1) out = out.replace(rx(w), "<mark>$1</mark>"); }); return out; };
const itemByTitle = t => D.items.find(i => i.t === t);
const head = (eyebrow, title, intro = "", right = "") => `<div class="sec-head"><div>${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ""}<h2>${title}</h2>${intro ? `<p class="intro">${intro}</p>` : ""}</div>${right}</div>`;

function card(it, i = 0, words = []){
  const fav = favs.has(it.t);
  const phone = it.p ? `<span class="phone">${esc(it.p)}<a class="mini call" href="${telOf(it.p)}" data-label="${esc(it.t)}" data-num="${esc(it.p)}">${svg("phone")}Call</a><button class="mini" type="button" data-copy="${esc(it.p)}">Copy</button></span>` : "";
  return `<article class="card reveal" style="--i:${i}">
    <span class="badge b-${it.cat}">${svg(it.cat)}</span>
    <div class="card-body">
      <h3 class="t">${highlight(it.t, words)}</h3>
      <p class="d">${highlight(it.d, words)}</p>
      ${phone ? `<div class="meta">${phone}</div>` : ""}
      <div class="actions">
        <a class="act" href="${esc(it.u)}" target="_blank" rel="noopener">Open ${svg("open")}</a>
        ${it.g && G[it.g] ? `<button class="act soft" type="button" data-guide="${it.g}">How to</button>` : ""}
      </div>
      <div class="foot-row"><span class="checked">${svg("shield")}Checked ${esc(monthLabel(it.c || D.reviewed) || "recently")}</span><a class="report" href="${reportHref(it.t)}" data-feedback data-about="${esc(it.t)}">Report a problem</a></div>
    </div>
    <button class="star" type="button" data-fav="${esc(it.t)}" aria-pressed="${fav}" aria-label="${fav?"Remove from":"Add to"} favorites: ${esc(it.t)}">${svg("star")}</button>
  </article>`;
}
function bCard([n, type], i = 0, words = []){
  return `<a class="card bcard reveal" style="--i:${i}" href="${MAPS(n)}" target="_blank" rel="noopener" aria-label="${esc(n)}, ${esc(type)}. Walking directions">
    <div class="bimg">${BLD_PIC[n] ? photo(BLD_PIC[n], n) : `<span class="bimg-ic">${svg("building")}</span>`}</div>
    <div class="card-body"><h3 class="t">${highlight(n, words)}</h3><div class="meta"><span class="chip">${esc(type)}</span><span class="note">Directions ›</span></div></div>
  </a>`;
}
function guideCard(id, i = 0, words = []){
  const g = G[id];
  return `<button class="card gcard reveal" style="--i:${i}" type="button" data-guide="${id}">
    <span class="badge b-guide">${svg("guide")}</span>
    <div class="card-body"><h3 class="t">${highlight(g.title, words)}</h3><p class="d">${esc(g.who)}</p>
    <div class="meta"><span class="chip">${esc(g.time)}</span>${g.apps ? `<span class="chip app">Has an app</span>` : ""}</div></div>
  </button>`;
}
function bento(){
  return `<section class="io">${head("Your campus","Homewood, up close.","Tap a place for walking directions.")}
    <div class="bento">${D.places.filter(p => PICS[p.pic]).map(p => `<figure class="ph">
      ${photo(p.pic, p.title)}
      <figcaption><b>${esc(p.title)}</b><span>${esc(p.caption)}</span></figcaption>
      <a href="${MAPS(p.title)}" target="_blank" rel="noopener" aria-label="Directions to ${esc(p.title)}"></a></figure>`).join("")}</div></section>`;
}

/* ================= personalization ================= */
const CHECK = {
  jhed:{label:"Set up your JHED login and MFA", g:"jhed"},
  wifi:{label:"Get on campus Wi-Fi (Hopkins network)", g:"wifi"},
  jcard:{label:"Get your J-Card and add it to your phone", g:"jcard"},
  canvas:{label:"Install Canvas and find your courses", g:"canvas"},
  ois:{label:"Finish OIS check-in (international)", g:"ois"},
  transloc:{label:"Install TransLoc for shuttles", g:"transloc"},
  livesafe:{label:"Install LiveSafe", g:"livesafe"},
  emergency:{label:"Save the campus emergency number", g:"emergency"},
  classes:{label:"Add your classes to My week", action:"addclass"},
  groups:{label:"Join one club in Hopkins Groups", g:"groups"},
  sis:{label:"Check SIS for holds and your registration date", g:"sis"},
  handshake:{label:"Set up your Handshake profile", g:"handshake"},
  printing:{label:"Register for mobile printing", g:"printing"},
  rec:{label:"Visit the rec center", g:"rec"},
  bluejay:{label:"Try a Blue Jay Shuttle night ride", g:"bluejay"},
  insurance:{label:"Enroll in or waive student health insurance", g:"insurance"},
  calendar:{label:"Save this semester's key dates", g:"calendar"},
  grad:{label:"Bookmark Homewood Graduate Affairs", u:"https://homewoodgrad.jhu.edu/student-services/"},
  advising:{label:"Meet your advisor or program coordinator", u:"https://engineering.jhu.edu/advising"},
};
function checklistIds(p){
  if (!p) return [];
  const ids = [], isNew = p.status === "new";
  const grad = p.level === "masters" || p.level === "phd";
  if (isNew) ids.push("jhed","wifi","jcard","canvas","insurance");
  if (p.intl) ids.push("ois");
  ids.push("calendar");
  if (grad && isNew) ids.push("grad");
  if (isNew && p.school === "wse") ids.push("advising");
  if (realClasses().length === 0) ids.push("classes");
  if (isNew || p.travel?.includes("shuttle") || p.live !== "oncampus") ids.push("transloc");
  ids.push("emergency");
  if (isNew) ids.push("livesafe");
  if (p.live && p.live !== "oncampus") ids.push("bluejay");
  if (!isNew) ids.push("sis");
  if (p.interests?.includes("career")) ids.push("handshake");
  if (p.interests?.includes("clubs") || isNew) ids.push("groups");
  if (p.interests?.includes("fitness")) ids.push("rec");
  if (isNew) ids.push("printing");
  return [...new Set(ids)];
}
function picksFor(p){
  if (!p) return [];
  const t = [], I = p.interests || [], diet = p.diet || [];
  if (p.intl) t.push("International Services (OIS)");
  if (p.level === "masters" || p.level === "phd") t.push("Homewood Graduate Affairs", "Graduate Representative Organization");
  if (p.school === "wse") t.push("Engineering Advising");
  if (p.school === "ksas") t.push("Arts & Sciences Advising");
  if (p.travel?.includes("shuttle") || p.live === "commute") t.push("The JHMI shuttle (\"the Jimmy\")");
  if (p.live && p.live !== "oncampus") t.push("Blue Jay Shuttle & Night Ride", "Safety escort");
  if (I.includes("fitness")) t.push("O'Connor Rec Center");
  if (I.includes("clubs")) t.push("Hopkins Groups");
  if (I.includes("career")) t.push("Handshake", "Life Design Lab");
  if (I.includes("research")) t.push("Sheridan Libraries");
  if (I.includes("arts")) t.push("Baltimore Museum of Art");
  if (I.includes("explore")) t.push("Charm City Circulator", "Inner Harbor");
  if (I.includes("food") || diet.length) t.push("Cheap eats nearby", "Order ahead");
  if (diet.includes("halal")) t.push("Hopkins Café");
  if (p.travel?.includes("car")) t.push("Parking permits");
  if (I.includes("wellbeing")) t.push("Mental Health Services");
  return [...new Set(t)].map(itemByTitle).filter(Boolean).slice(0, 6);
}

/* ================= next class ================= */
function nextClass(){
  const now = new Date(), d = now.getDay(), m = now.getHours()*60 + now.getMinutes();
  for (let off = 0; off < 7; off++){
    const day = (d + off) % 7;
    const list = classes.filter(c => c.days.includes(day)).sort((a,b) => mins(a.start) - mins(b.start));
    for (const c of list){
      if (off === 0 && mins(c.end) <= m) continue;
      const live = off === 0 && mins(c.start) <= m;
      const startsIn = off === 0 && !live ? mins(c.start) - m : null;
      const when = live ? `Happening now · ends ${fmt(c.end)}` : off === 0 ? `Today at ${fmt(c.start)}` : off === 1 ? `Tomorrow at ${fmt(c.start)}` : `${DAY[day]} at ${fmt(c.start)}`;
      return {c, when, startsIn};
    }
  }
  return null;
}
function classGo(c, cls = "pill light"){
  if (c.mode === "online") return c.link ? `<a class="${cls}" href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">${svg("video")}Join class</a>` : `<button class="${cls}" type="button" data-edit="${c.id}">${svg("video")}Add meeting link</button>`;
  return `<a class="${cls}" href="${MAPS(c.bldg)}" target="_blank" rel="noopener">${svg("walk")}Walk there</a>`;
}

/* ================= views ================= */
// A simple rule of thumb: leave 15 minutes before an in-person class.
const leaveBy = c => { const m = mins(c.start) - 15; return fmt(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`); };
function nextTileHTML(){
  const n = nextClass();
  if (!n) return `<span class="eyebrow">Up next</span><span class="big">No classes this week.</span><span class="sub">Upload your SIS schedule or add classes by hand.</span>
       <div class="row"><button class="pill light" type="button" data-import>${svg("upload")}Upload my schedule</button><button class="pill glass" type="button" data-addclass>Add by hand</button></div>`;
  return `<span class="eyebrow">Up next${n.c.ex ? " · example class" : ""}</span>
      ${n.c.mode === "online" ? `<span class="online-badge">${svg("video",'width="14" height="14"')}Online</span>` : ""}
      <span class="big">${esc(n.c.name)}</span>
      <span class="sub">${esc(n.when)} · ${esc(where(n.c))}</span>
      ${n.startsIn !== null && n.c.mode !== "online" && n.startsIn > 15 && n.startsIn <= 120 ? `<span class="leave">${svg("walk",'width="14" height="14"')}Leave by ${esc(leaveBy(n.c))}</span>` : ""}
      ${n.startsIn !== null ? `<span class="count">Starts in ${Math.floor(n.startsIn/60) ? Math.floor(n.startsIn/60)+"h " : ""}${n.startsIn%60}m${n.startsIn <= 15 ? (n.c.mode==="online" ? " · time to log on" : " · time to walk") : ""}</span>` : ""}
      <div class="row">${n.c.ex ? `<button class="pill light" type="button" data-import>${svg("upload")}Upload my schedule</button>` : classGo(n.c)}<button class="pill glass" type="button" data-tab="academics">My week</button></div>`;
}
function dueItem(d){
  const r = relDue(d.due);
  return `<li class="due-item${r.late ? " late" : r.soon ? " soon" : ""}">
    <button class="tick" type="button" data-done="${esc(d.uid)}" aria-pressed="${d.isDone}" aria-label="Mark done: ${esc(d.title)}">${svg("check")}</button>
    <div class="due-text"><b>${d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a>` : esc(d.title)}</b>
    <span>${d.course ? esc(d.course) + " · " : ""}<span class="when">${esc(r.text)}</span></span></div></li>`;
}
function dueTileHTML(limit = 4){
  const list = upcoming(7);
  if (!hasDue()) return `<div class="tile due-tile">
      <span class="eyebrow">Due soon</span>
      <span class="big2">See every Canvas deadline here.</span>
      <p class="note">Paste your private Canvas calendar link once. No password needed.</p>
      <div class="row"><button class="pill primary" type="button" data-canvas>${svg("link")}Connect Canvas</button><button class="pill secondary" type="button" data-adddue>Add a deadline</button></div></div>`;
  return `<div class="tile due-tile">
      <div class="cl-head"><div><span class="eyebrow">Due in the next 7 days</span><span class="cl-count">${list.length ? `${list.length} to do` : "All clear"}</span></div>
      <button class="mini" type="button" data-tab="academics">See all</button></div>
      ${due.error ? `<p class="warn">${esc(due.error)} <button class="linkbtn" type="button" data-canvas>Fix</button></p>` : ""}
      ${list.length ? `<ul class="due-list">${list.slice(0, limit).map(dueItem).join("")}</ul>${list.length > limit ? `<button class="linkbtn" type="button" data-tab="academics">+ ${list.length - limit} more</button>` : ""}`
        : `<p class="note">Nothing due this week. Nice.</p>`}
    </div>`;
}

/* One card that changes with the time of day, so the right things are on top. */
function contextCard(){
  const now = new Date(), h = now.getHours(), d = now.getDay(), wk = d >= 1 && d <= 5;
  const rec = HOURS.status("rec", now), brody = HOURS.status("brody", now);
  const row = (icon, title, sub, action) => `<li><span class="ctx-ic">${svg(icon)}</span><div><b>${title}</b><span>${sub}</span></div>${action}</li>`;
  const guide = id => `<button class="mini" type="button" data-guide="${id}">How</button>`;
  const link = u => `<a class="mini" href="${u}" target="_blank" rel="noopener">Open</a>`;
  const call = (label, num) => `<a class="mini call" href="${telOf(num)}" data-label="${label}" data-num="${num}">${svg("phone")}Call</a>`;
  let eyebrow, title, rows;
  if (h >= 22 || h < 5){
    eyebrow = "Late night"; title = "Getting home safely.";
    rows = [ row("move", "Free night ride", "Request a Night Ride in TransLoc before 2 AM, or call 410-516-8700.", guide("bluejay")),
             row("walk", "Safety escort", "Security will walk or drive you. 410-516-4600.", call("Safety escort", "410-516-4600")),
             row("book", "Brody Learning Commons", brody.text, link(HOURS.brody.url)) ];
  } else if (d === 0 && h >= 16){
    const counts = [1,2,3,4,5].map(x => classes.filter(c => !c.ex && c.days.includes(x)).length);
    eyebrow = "Sunday evening"; title = "Your week ahead.";
    rows = [ row("cal", "Classes this week", realClasses().length ? ["Mon","Tue","Wed","Thu","Fri"].map((n, i) => `${n} ${counts[i]}`).join(" · ") : "Add your schedule to plan the week.", `<button class="mini" type="button" data-tab="academics">Plan</button>`),
             row("guide", "Due this week", hasDue() ? `${upcoming(7).length} things` : "Connect Canvas to see them here.", hasDue() ? `<button class="mini" type="button" data-tab="academics">See</button>` : `<button class="mini" type="button" data-canvas>Connect</button>`),
             row("food", "Groceries and meals", "Plan cheap meals before the week gets busy.", link("https://studentaffairs.jhu.edu/dining/where-to-eat/")) ];
  } else if (d === 6 || d === 0 || (d === 5 && h >= 15)){
    eyebrow = "Weekend"; title = "Get off campus a little.";
    rows = [ row("fun", "Events this weekend", "Clubs, talks and free food.", `<button class="mini" type="button" data-tab="fun">See</button>`),
             row("star", "Baltimore Museum of Art", "Free, and right next to campus.", link(itemByTitle("Baltimore Museum of Art")?.u || "#")),
             row("move", "Downtown and Federal Hill", "Free on the Charm City Circulator, Purple route.", guide("citybus")) ];
  } else if (h >= 5 && h < 11){
    eyebrow = "This morning"; title = "Before your first class.";
    rows = [ row("move", "Shuttle times", "Live arrivals for the JHMI and other routes.", `<button class="mini" type="button" data-tab="move">See</button>`),
             row("food", "Order breakfast ahead", "Transact Mobile Ordering at participating spots.", guide("mobile-order")),
             row("fun", "Rec center", rec.text, link(HOURS.rec.url)) ];
  } else if (h >= 11 && h < 14){
    eyebrow = "Lunchtime"; title = "Where to eat.";
    rows = [ row("food", "Dining hours today", "Every Homewood dining spot, from the official page.", link("https://studentaffairs.jhu.edu/dining/where-to-eat/")),
             row("clock", "Order ahead", "Pick up without waiting in line.", guide("mobile-order")),
             row("star", "Free groceries", "Hopkins Food Pantry: Mon 9–3, Tue 3–8.", link("https://students.jhu.edu/hopkins-food-pantry/")) ];
  } else {
    eyebrow = h < 17 ? "This afternoon" : "This evening"; title = "Study, move, recharge.";
    rows = [ row("book", "Brody Learning Commons", brody.text, link(HOURS.brody.url)),
             row("fun", "Rec center", rec.text, link(HOURS.rec.url)),
             row("fun", "Events today", "Clubs, talks and free food.", `<button class="mini" type="button" data-tab="fun">See</button>`) ];
  }
  return `<section class="ctx tile io" aria-label="${eyebrow}"><span class="eyebrow">${eyebrow}</span><h2 class="ctx-title">${title}</h2><ul class="ctx-list">${rows.join("")}</ul></section>`;
}

function openNowHTML(){
  const pill = (id) => { const st = HOURS.status(id); const p = HOURS[id];
    return `<a class="open-pill ${st.known ? (st.open ? (st.closingSoon ? "soon" : "open") : "closed") : "unknown"}" href="${p.url}" target="_blank" rel="noopener">
      <span class="dot" aria-hidden="true"></span><b>${esc(p.short)}</b><span>${esc(st.text)}</span></a>`; };
  return `<div class="open-row" aria-label="Right now"><span class="open-pill wx" id="wxPill" hidden></span><a class="open-pill bus" id="jhmiPill" href="#move" data-tab="move" hidden></a>${pill("rec")}${pill("brody")}
    <a class="open-pill unknown" href="https://studentaffairs.jhu.edu/dining/where-to-eat/" target="_blank" rel="noopener"><span class="dot" aria-hidden="true"></span><b>Dining</b><span>Today's hours</span></a></div>`;
}

/* ================= key dates ================= */
const ymdLocal = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const parseDay = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const fmtDay = (s, opts = { weekday: "short", month: "short", day: "numeric" }) => parseDay(s).toLocaleDateString([], opts);
function keyDates(){
  const today = ymdLocal(new Date());
  const grad = profile && (profile.level === "masters" || profile.level === "phd");
  return (D.keyDates || []).filter(k => !(grad && k.ug)).map(k => {
    const end = k.to || k.from, days = Math.round((parseDay(k.from) - parseDay(today)) / 864e5);
    return Object.assign({}, k, { past: end < today, now: k.from <= today && end >= today, days });
  });
}
function keyDateHTML(){
  const k = keyDates().find(k => !k.past && (k.now || k.days <= 30));
  if (!k) return "";
  const when = k.now ? (k.to ? `now, until ${fmtDay(k.to)}` : "today") : k.days === 1 ? `tomorrow, ${fmtDay(k.from)}` : `${fmtDay(k.from)}, in ${k.days} days`;
  return `<button class="keydate" type="button" data-dates><span class="keydate-ic">${svg("cal")}</span><span><b>${esc(k.label)}</b>${k.ug ? " (undergrad)" : ""} ${esc(when)}</span><span class="keydate-more">All dates ${svg("chev")}</span></button>`;
}
const dateRow = k => `<li class="${k.past ? "past" : k.now ? "now" : ""}"><span class="d">${esc(fmtDay(k.from, { month: "short", day: "numeric" }))}${k.to ? " – " + esc(fmtDay(k.to, { month: "short", day: "numeric" })) : ""}</span><span class="l">${esc(k.label)}${k.ug ? ' <em class="tag">Undergrad</em>' : ""}</span><span class="w">${k.past ? "Done" : k.now ? "Now" : k.days === 1 ? "Tomorrow" : `In ${k.days} days`}</span></li>`;
function viewDates(){
  const list = keyDates();
  return `<section id="dates" class="io">${head("Semester", "Key dates.", "Homewood full-time programs. Your school or program may have its own deadlines.")}
    <ul class="dates-list">${list.filter(k => !k.past).map(dateRow).join("")}</ul>
    ${list.some(k => k.past) ? `<details class="dates-past"><summary>Earlier this year</summary><ul class="dates-list">${list.filter(k => k.past).map(dateRow).join("")}</ul></details>` : ""}
    <p class="note">From the <a href="${D.keyDatesSource.u}" target="_blank" rel="noopener">${esc(D.keyDatesSource.t)}</a> and the <a href="${D.keyDatesUgSource.u}" target="_blank" rel="noopener">${esc(D.keyDatesUgSource.t)}</a>. Graduate and part-time deadlines can differ; check SIS or your program coordinator.</p></section>`;
}

/* ================= live: weather, shuttles, events ================= */
const live = { wx: null, jhmi: null, events: null, health: null };
async function refreshLive(which = ["wx", "jhmi", "events"]){
  if (!LIVE) return;
  const jobs = [];
  if (which.includes("wx")) jobs.push(LIVE.weather().then(w => live.wx = w).catch(() => {}));
  if (which.includes("jhmi")) jobs.push(LIVE.jhmiNext().then(j => live.jhmi = j).catch(() => { live.jhmi = live.jhmi || null; }));
  if (which.includes("events")) jobs.push(LIVE.events().then(e => live.events = e).catch(() => {}));
  const hadEvents = !!live.events;
  await Promise.all(jobs);
  if (!hadEvents && live.events && tab === "fun" && !$("#q").value) render(true);
  paintLive();
}
function paintLive(){
  const wxPill = $("#wxPill"), jp = $("#jhmiPill"), note = $("#wxNote");
  if (wxPill && live.wx){
    const nextRain = live.wx.hours.find(h => h.t > new Date() && h.t < new Date(Date.now() + 12 * 36e5) && h.rain >= 50);
    wxPill.hidden = false;
    wxPill.innerHTML = `<span class="wx-ic" aria-hidden="true">${svg(nextRain ? "rain" : "sun")}</span><b>${live.wx.temp}°F</b><span>${esc(live.wx.text)}${nextRain ? ` · rain ${nextRain.t.toLocaleTimeString([], { hour: "numeric" })}` : ""}</span>`;
  }
  if (note && live.wx){
    const n = nextClass(), now = new Date();
    let adv = null;
    if (n && !n.c.ex && n.c.mode !== "online" && (n.when.startsWith("Today") || n.when.startsWith("Happening"))){
      const [sh, sm] = n.c.start.split(":").map(Number), [eh, em] = n.c.end.split(":").map(Number);
      const a = new Date(now); a.setHours(sh, sm, 0, 0); const b = new Date(now); b.setHours(eh, em, 0, 0);
      adv = LIVE.advice(live.wx, a, b, n.c.name);
    } else adv = LIVE.advice(live.wx, now, new Date(now.getTime() + 6 * 36e5), "");
    note.hidden = !adv; if (adv) note.innerHTML = `${svg(adv.kind === "rain" ? "rain" : "sun", 'width="16" height="16"')}${esc(adv.text)}`;
  }
  if (jp){
    if (live.jhmi){ jp.hidden = false; jp.innerHTML = `<span class="dot live" aria-hidden="true"></span><b>JHMI</b><span>${live.jhmi.arriving || live.jhmi.mins === 0 ? "arriving" : `${live.jhmi.mins} min`} at ${esc(live.jhmi.stop)}</span>`; }
    else jp.hidden = true;
  }
  const ec = $("#eventsCard");
  if (ec && live.events?.events){
    const now = Date.now(), endToday = new Date(); endToday.setHours(23, 59, 59);
    let list = live.events.events.filter(e => Date.parse(e.e) > now && Date.parse(e.s) <= endToday), label = "Today at Hopkins";
    if (list.length < 2){ const t2 = new Date(endToday.getTime() + 864e5); list = live.events.events.filter(e => Date.parse(e.e) > now && Date.parse(e.s) <= t2); label = "Today and tomorrow"; }
    list = [...list.filter(e => e.f), ...list.filter(e => !e.f)].slice(0, 4).sort((a, b) => a.s.localeCompare(b.s));
    ec.hidden = !list.length;
    ec.innerHTML = `<div class="cl-head"><div><span class="eyebrow">${label}</span><h2 class="ctx-title">What's on.</h2></div><button class="mini" type="button" data-tab="fun">All events</button></div>
      <ul class="ev-list">${list.map(eventRow).join("")}</ul>`;
  }
}
const EVCATS = [["all", "All"], ["social", "Social & arts"], ["learn", "Learn & career"], ["service", "Service"], ["active", "Sports & wellness"], ["meet", "Club meetings"]];
const EVMAP = { social: /social|concert|performance|art|maker|dinner|gala|party|cultural|film|game/i, learn: /academic|educational|workshop|class|speaker|lecture|webinar|conference|career|info|research/i,
  service: /community service|volunteer|fundrais|philanthrop|service/i, active: /athletic|sport|wellness|well-being|recreation|fitness/i, meet: /meeting/i };
let evShown = [];
function eventRow(e){
  const idx = evShown.push(e) - 1;
  const s = new Date(e.s), now = Date.now(), on = Date.parse(e.s) <= now;
  const time = e.ad ? "All day" : on ? "Happening now" : s.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const day = s.toDateString() === new Date().toDateString() ? "" : s.toLocaleDateString([], { weekday: "short" }) + " ";
  return `<li><a href="${esc(e.u || "https://jhu.campusgroups.com/events")}" target="_blank" rel="noopener">
    <span class="ev-time${on ? " on" : ""}">${esc(day + time)}</span>
    <span class="ev-main"><b>${esc(e.t)}</b><span>${esc(e.h || "")}${e.p ? " · " + esc(e.p) : ""}</span></span>
    ${e.f ? `<span class="food-chip">${svg("pizza", 'width="13" height="13"')}Food</span>` : ""}</a>
    <button class="ev-add" type="button" data-ev-ics="${idx}" aria-label="Add ${esc(e.t)} to my calendar">${svg("calplus")}</button></li>`;
}
function viewEvents(){
  if (!live.events?.events) return `<section id="events" class="io">${head("Events", "What's on this week.", "Loading events from Hopkins Groups…")}</section>`;
  const foodOnly = store.get("bjb-food", false), now = Date.now(), cat = store.get("bjb-evcat", "all");
  const list = live.events.events.filter(e => Date.parse(e.e) > now && (!foodOnly || e.f) && (cat === "all" || EVMAP[cat]?.test(e.ty || "")));
  const byDay = {}; list.forEach(e => { const k = new Date(e.s).toDateString(); (byDay[k] ||= []).push(e); });
  const label = k => { const d = new Date(k), t = new Date(); const tm = new Date(t); tm.setDate(t.getDate() + 1);
    return d.toDateString() === t.toDateString() ? "Today" : d.toDateString() === tm.toDateString() ? "Tomorrow" : d.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" }); };
  return `<section id="events" class="io">${head("Events", "What's on this week.", `From Hopkins Groups, updated ${new Date(live.events.built).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}. Tap an event to RSVP.`,
    `<button class="pill ${foodOnly ? "primary" : "secondary"}" type="button" data-foodonly aria-pressed="${foodOnly}">${svg("pizza")}Free food only</button>`)}
    <div class="route-chips ev-cats" role="group" aria-label="Event type">${EVCATS.map(([id, l]) => `<button type="button" class="route-chip" data-evcat="${id}" aria-pressed="${id === cat}">${l}</button>`).join("")}</div>
    ${Object.keys(byDay).length ? Object.entries(byDay).map(([k, evs]) => `<h3 class="subhead day-head">${esc(label(k))} <span class="note">${evs.length} event${evs.length > 1 ? "s" : ""}</span></h3><ul class="ev-list big">${evs.slice(0, 40).map(eventRow).join("")}</ul>`).join("")
      : `<div class="empty">${foodOnly || cat !== "all" ? "No events match these filters this week." : "No events listed this week."}</div>`}
    <p class="note">Some events are for members only. Locations show after you sign in to Hopkins Groups.</p></section>`;
}

/* Live shuttle board (Get around tab) */
let shuttleRoute = store.get("bjb-route", 26), shuttleTimer = null;
function shuttleBoardHTML(){
  return `<section id="shuttles" class="tile shuttle-board">
    <div class="cl-head"><div><span class="eyebrow"><span class="dot live" aria-hidden="true"></span> Live</span><h2 class="ctx-title">Shuttles right now.</h2></div>
    <button class="mini" type="button" data-shuttlemap aria-pressed="false">${svg("map",'width="13" height="13"')}Map</button></div>
    <div class="route-chips" role="tablist" aria-label="Routes">${LIVE ? LIVE.ROUTES.map(r => `<button type="button" role="tab" class="route-chip" data-route="${r.id}" aria-selected="${r.id === shuttleRoute}">${esc(r.short)}</button>`).join("") : ""}</div>
    <div id="shuttleMap" class="shuttle-map" hidden aria-label="Map of the route and its buses"></div>
    <div id="shuttleStops" class="stops" aria-live="polite"><p class="note">Loading live arrivals…</p></div>
    <p class="note">Times come from the Hopkins shuttle tracker and update every 30 seconds.</p></section>`;
}
async function paintShuttles(){
  const box = $("#shuttleStops"); if (!box || !LIVE) return;
  try {
    const [list, counts] = await Promise.all([LIVE.arrivals([shuttleRoute]), LIVE.vehicles().catch(() => ({}))]);
    const r = LIVE.ROUTES.find(x => x.id === shuttleRoute), n = counts[shuttleRoute] || 0;
    const stops = list.filter(s => s.route === shuttleRoute);
    box.innerHTML = `<p class="route-name"><b>${esc(r.name)}</b><span class="${n ? "ok" : ""}">${n ? `${n} bus${n > 1 ? "es" : ""} running` : "No buses running right now"}</span></p>
      ${stops.length ? `<ol class="stop-list">${stops.map(s => `<li><span class="stop">${esc(s.stop)}</span><span class="times">${s.next.length ? s.next.map((t, i) => `<span class="${i ? "later" : "first"}">${t.arriving || t.mins === 0 ? "Now" : t.mins + " min"}</span>`).join("") : `<span class="later">–</span>`}</span></li>`).join("")}</ol>`
        : `<p class="note">No arrival times for this route right now. Check the schedule on the shuttle page.</p>`}`;
  } catch {
    box.innerHTML = `<p class="note">Couldn't load live times. Open the <a href="https://jhu.transloc.com" target="_blank" rel="noopener">shuttle tracker</a> instead.</p>`;
  }
}

function viewHome(){
  const ids = checklistIds(profile), done = ids.filter(id => doneSet.has(id)).length, left = ids.filter(id => !doneSet.has(id));
  const pct = ids.length ? Math.round(done / ids.length * 100) : 0;
  const favItems = D.items.filter(it => favs.has(it.t));
  // First-time visitors see setup early; new students see their checklist early. Returning students get it last.
  const planFirst = !profile || (profile.status === "new" && left.length > 0);
  const plan = profile ? (left.length ? `
    <section class="tile next-steps io" aria-label="Your checklist">
      <div class="cl-head"><div><span class="eyebrow">${profile.status === "new" ? "Your first weeks" : "Your checklist"}</span><span class="cl-count">${done} of ${ids.length} done</span></div>
      <span class="ring" style="--p:${pct}"><span>${pct}%</span></span></div>
      <ul class="cl">${left.slice(0, 3).map(id => checkRow(id)).join("")}</ul>
      ${left.length > 3 ? `<button class="linkbtn" type="button" data-checklist>See all ${ids.length} steps</button>` : ""}
    </section>` : "")
    : `<section class="tile setup io">
      <span class="eyebrow">Make Blue Jay Buddy yours</span>
      <span class="big2">Five quick questions. One plan made for you.</span>
      <ul class="bul"><li>A checklist for your first weeks or new semester</li><li>Your classes from an SIS screenshot, with "up next"</li><li>Picks for your program, home and interests</li></ul>
      <button class="pill primary" type="button" data-wizard>${svg("sparkle")}Make it mine</button>
      <span class="note">About a minute. Stays on this device.</span>
    </section>`;

  return `
  <section class="dash" aria-label="Today">
    <div class="tile next reveal">${nextTileHTML()}<p class="wx-note" id="wxNote" hidden></p></div>
    ${dueTileHTML()}
  </section>
  ${openNowHTML()}
  <section class="tile near-tile io" data-near-slot aria-label="Shuttles near you"></section>
  ${keyDateHTML()}
  <div data-install-slot></div>
  ${planFirst ? plan : ""}
  ${favItems.length ? `<section class="io" aria-label="Favorites"><h2 class="subhead">Your favorites</h2><div class="chips">${favItems.map(it => `<a class="chiplink" href="${esc(it.u)}" target="_blank" rel="noopener"><span class="badge sm b-${it.cat}">${svg(it.cat)}</span>${esc(it.t)}</a>`).join("")}</div></section>` : ""}
  ${contextCard()}
  <section class="tile events-tile io" id="eventsCard" aria-label="Events" hidden></section>
  ${planFirst ? "" : plan}
  <section class="io" aria-labelledby="h-apps">
    <h2 class="subhead" id="h-apps">Explore Hopkins</h2>
    <nav class="launcher" aria-label="Sections and apps">${launcher()}</nav>
  </section>
  <section class="tile fb-tile io" aria-labelledby="h-fb"><div class="fb-head"><span class="eyebrow">Feedback</span><h2 class="ctx-title" id="h-fb">Help make it better.</h2>
    <p class="note">Built by a student, for students. Found something wrong, or want a feature? Write it here.</p></div>
    <div data-fb-slot><a class="pill primary" href="mailto:${D.contact}?subject=Blue%20Jay%20Buddy%20feedback">Email feedback</a></div></section>`;
}
// The launcher: Hopkins apps students open daily, then every section of Blue Jay Buddy.
// "Explore": full-screen photo panels, one per section, plus the Hopkins apps students open every day.
const PANELS = [["academics","Classes","Your classes, deadlines and key dates"],["move","Get around","Live shuttles, night rides and the city"],
  ["fun","Events & rec","What's on at Hopkins this week"],["food","Food","Where to eat and what's open"],["map","Buildings","Every building, with walking directions"],
  ["health","Health","Doctors, counseling and 24/7 support"],["services","Services","IDs, IT, visas, careers and housing"],["guides","Guides","How to do anything at Hopkins"]];
function launcher(){
  const apps = [["Canvas","https://canvas.jhu.edu","academics"],["SIS","https://sis.jhu.edu","services"],["Library","https://www.library.jhu.edu","book"],["Dining","https://studentaffairs.jhu.edu/dining/where-to-eat/","food"]];
  return `<div class="applinks">${apps.map(([l, u, ic]) => `<a class="applink" href="${u}" target="_blank" rel="noopener">${svg(ic)}${l}${svg("open")}</a>`).join("")}<button class="applink" type="button" data-tools="gpa">${svg("calc")}Study tools</button><button class="applink" type="button" data-sos>${svg("alert")}Emergency card</button></div>
    <div class="panels">${PANELS.map(([id, k, h]) => `<section class="panel" aria-label="${esc(k)}">${photo(SEC_PIC[id][0], SEC_PIC[id][1])}
      <div class="panel-in"><span class="kicker">${esc(k)}</span><h3>${esc(h)}</h3><button class="xbtn" type="button" data-tab="${id}">Explore</button></div>
      <span class="credit">${credit(SEC_PIC[id][0])}</span></section>`).join("")}
      <section class="panel video" aria-label="Baltimore">
        <video class="panel-video" muted loop playsinline preload="metadata" poster="assets/video/baltimore-aerial.jpg" aria-hidden="true">
          <source src="assets/video/baltimore-aerial.mp4" type="video/mp4"></video>
        <div class="panel-in"><span class="kicker">Baltimore</span><h3>Baltimore, right outside the gates</h3>
        <div class="row"><button class="xbtn" type="button" data-tab="fun">Things to do</button><button class="xbtn" type="button" data-guide="citybus">Free city buses</button></div></div>
        <button class="show-btn vid-btn" type="button" aria-label="Pause the video" aria-pressed="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg></button>
        <span class="credit" id="vidCredit"></span></section>
      <section class="panel sos" aria-label="Safety"><div class="panel-in"><span class="kicker">Safety</span><h3>Emergency numbers, escorts and crisis support</h3>
      <div class="row"><button class="xbtn" type="button" data-tab="safety">Explore</button><a class="xbtn red" href="tel:4105167777" data-label="Campus emergency" data-num="410-516-7777">Call campus emergency</a></div></div></section></div>`;
}
function checkRow(id){
  return `<li class="${doneSet.has(id)?"done":""}">
    <button class="tick" type="button" data-tick="${id}" aria-pressed="${doneSet.has(id)}" aria-label="Mark done: ${esc(CHECK[id].label)}">${svg("check")}</button>
    <span>${esc(CHECK[id].label)}</span>
    ${CHECK[id].g ? `<button class="mini" type="button" data-guide="${CHECK[id].g}">How</button>` : CHECK[id].u ? `<a class="mini" href="${CHECK[id].u}" target="_blank" rel="noopener">Open</a>` : `<button class="mini" type="button" data-import>Add</button>`}
  </li>`;
}
function checklistSheet(){
  const ids = checklistIds(profile), done = ids.filter(id => doneSet.has(id)).length;
  openSheet(`<div class="wiz-top"><span class="eyebrow">${done} of ${ids.length} done</span><button class="iconx" type="button" data-close aria-label="Close">${svg("close")}</button></div>
    <h2 id="sheetTitle">Your checklist</h2><ul class="cl full">${ids.map(checkRow).join("")}</ul>`);
}

function viewWeek(){
  const today = new Date().getDay(), hasEx = classes.some(c => c.ex);
  return `
  <section id="week" class="io">
    ${head("Schedule","My week.", `${hasEx ? "The two classes shown are examples. Add yours and they disappear. " : ""}Tap Edit to change any class. Saved only on this device.`,
      `<div class="week-actions"><button class="pill primary" type="button" data-import>${svg("upload")}Upload SIS schedule</button><button class="pill secondary" type="button" data-addclass>${svg("plus")}Add by hand</button><button class="pill secondary" type="button" id="icsBtn">${svg("cal")}Add to my calendar</button></div>`)}
    <div class="week">${[1,2,3,4,5].map(d => {
      const list = classes.filter(c => c.days.includes(d)).sort((a,b) => mins(a.start) - mins(b.start));
      return `<div class="day${d===today?" is-today":""}${list.length?"":" empty"}"><h4>${DAY[d].slice(0,3)}${d===today?" · Today":""}</h4>${list.length ? list.map(c => `
        <div class="cls${c.ex?" example":""}${c.mode==="online"?" online":""}"><b>${esc(c.name)}</b><span class="tm">${fmt(c.start)} – ${fmt(c.end)}</span><span>${c.mode==="online" ? `${svg("video",'width="13" height="13"')} Online` : esc(where(c))}</span>
        <span class="acts">${classGo(c, "mini")}<button class="mini" type="button" data-edit="${c.id}">${svg("edit")}Edit</button></span></div>`).join("") : `<span class="note">Free</span>`}</div>`;
    }).join("")}</div>
  </section>`;
}

/* class form: in person / online / hybrid. Used for add, edit and inside the setup. */
function classForm(px, c = null, compact = false){
  const v = c || {mode:"inperson", days:[], start:"09:00", end:"10:15", bldg:"Malone Hall", room:"", link:""};
  const mode = v.mode || "inperson";
  return `<form class="addc" data-classform="${px}" ${c && !c.ex ? `data-editing="${c.id}"` : ""}>
    <label for="${px}-name">Course name<input id="${px}-name" required placeholder="e.g. Machine Learning" maxlength="60" value="${esc(c && !c.ex ? v.name : "")}"></label>
    <div><span class="lbl">How does it meet?</span><div class="seg" role="radiogroup" aria-label="How does it meet">
      ${[["inperson","In person"],["online","Online"],["hybrid","Hybrid"]].map(([m,l]) => `<label><input type="radio" name="${px}-mode" value="${m}" ${mode===m?"checked":""}><span>${l}</span></label>`).join("")}
    </div></div>
    <div><span class="lbl">Days</span><div class="days" role="group" aria-label="Days">${["Mon","Tue","Wed","Thu","Fri"].map((d,i)=>`<label><input type="checkbox" id="${px}-d${i+1}" value="${i+1}" ${v.days.includes(i+1)?"checked":""}><span>${d}</span></label>`).join("")}</div></div>
    <div class="row2"><label for="${px}-start">Starts<input id="${px}-start" type="time" required value="${esc(v.start)}"></label><label for="${px}-end">Ends<input id="${px}-end" type="time" required value="${esc(v.end)}"></label></div>
    <div class="row2" data-show="place" ${mode==="online"?"hidden":""}>
      <label for="${px}-bldg">Building<select id="${px}-bldg">${D.buildings.map(([b])=>`<option ${b===v.bldg?"selected":""}>${esc(b)}</option>`).join("")}</select></label>
      <label for="${px}-room">Room<input id="${px}-room" placeholder="e.g. 228" maxlength="12" value="${esc(v.room||"")}"></label>
    </div>
    <label for="${px}-link" data-show="link" ${mode==="inperson"?"hidden":""}>Meeting link <span class="note">(Zoom, Teams…) optional</span><input id="${px}-link" type="url" inputmode="url" placeholder="https://jhubluejays.zoom.us/j/…" value="${esc(v.link||"")}"></label>
    ${compact ? "" : `<label for="${px}-until">Last day of classes<input id="${px}-until" type="date" value="${esc(store.get("bjb-until","2026-12-11"))}"></label>`}
    <div class="sheet-actions">
      <button class="pill primary" type="submit">${c && !c.ex ? `${svg("check")}Save changes` : `${svg("plus")}Add class`}</button>
      ${c && !c.ex && !compact ? `<button class="pill ghost" type="button" data-del="${c.id}">${svg("trash")}Delete</button>` : ""}
    </div>
    <span class="note msg" role="status"></span>
  </form>`;
}
function classSheet(c = null){
  openSheet(`${c ? "" : ""}<div class="wiz-top"><span class="eyebrow">${c ? "Edit class" : "New class"}</span><button class="iconx" type="button" data-close aria-label="Close">${svg("close")}</button></div>
    <h2 id="sheetTitle">${c ? esc(c.name) : "Add a class"}</h2>${classForm("cf", c)}`);
}

// A photo banner at the top of each section page.
function secBanner(id){
  const s = D.sections.find(x => x.id === id) || (id === "guides" ? { label: "Guides", intro: "Step-by-step help with app download links." } : null);
  if (!s) return "";
  const pic = SEC_PIC[id];
  return `<header class="sec-banner${pic ? "" : " plain"}${id === "safety" ? " sos" : ""}">${pic ? photo(pic[0], pic[1], "", true) : ""}
    <div class="sec-banner-in"><h1>${esc(s.label)}</h1><p>${esc(s.intro)}</p></div>${pic ? `<span class="credit">${credit(pic[0])}</span>` : ""}</header>`;
}
function viewGuides(){
  const groups = [["start","Start here","New to Hopkins? Do these first."],["everyday","Everyday","Things you will do every week."],["health","Health and safety","Read these before you need them."]];
  return `${groups.map(([g,label,sub]) => `<section class="io"><h3 class="subhead">${label} <span class="note">· ${sub}</span></h3><div class="grid">${Object.keys(G).filter(id => G[id].group === g).map((id,i) => guideCard(id,i)).join("")}</div></section>`).join("")}`;
}
function viewDue(){
  const all = deadlines(), now = Date.now();
  const open = all.filter(d => !d.isDone && new Date(d.due) > now - 3 * 864e5), finished = all.filter(d => d.isDone).slice(-5);
  const synced = due.last ? `Updated ${new Date(due.last).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" })}` : "";
  return `<section id="due" class="io">
    ${head("Deadlines", "Due.", due.feed || due.items.length ? `From your Canvas calendar${synced ? " · " + synced : ""}. Tick things off as you finish them.` : "Connect Canvas once and every assignment shows up here. You can also add your own.",
      `<div class="week-actions">${due.feed ? `<button class="pill secondary" type="button" data-sync>${svg("refresh")}Refresh</button>` : `<button class="pill primary" type="button" data-canvas>${svg("link")}Connect Canvas</button>`}<button class="pill secondary" type="button" data-adddue>${svg("plus")}Add a deadline</button><button class="pill secondary" type="button" data-reminders>${svg("bell")}Reminders</button></div>`)}
    ${due.error ? `<p class="warn">${esc(due.error)} <button class="linkbtn" type="button" data-canvas>Fix the link</button></p>` : ""}
    ${open.length ? `<ul class="due-list big">${open.map(dueItem).join("")}</ul>` : `<div class="empty">${hasDue() ? "Nothing coming up. Enjoy it." : "No deadlines yet."}</div>`}
    ${finished.length ? `<details class="done-list"><summary>Recently done (${finished.length})</summary><ul class="due-list">${finished.map(dueItem).join("")}</ul></details>` : ""}
    ${due.feed ? `<p class="note">Gradescope deadlines show here when your instructor syncs them to Canvas. <button class="linkbtn" type="button" data-canvas>Change Canvas link</button></p>` : ""}
  </section>`;
}
function toolsTile(){
  return `<section class="tile tools-tile io" aria-label="Study tools"><div><span class="eyebrow">Study tools</span><h2 class="ctx-title">Grades and focus.</h2></div>
    <div class="tool-btns"><button class="pill secondary" type="button" data-tools="gpa">${svg("calc")}GPA</button><button class="pill secondary" type="button" data-tools="final">${svg("check")}Final grade</button><button class="pill secondary" type="button" data-tools="timer">${svg("clock")}Focus timer</button></div></section>`;
}
function sosTile(){
  return `<section class="tile sos-tile io" aria-label="Emergency card"><span class="call-ic red">${svg("shield")}</span><div><b>Emergency card</b><span>Every safety and crisis number in one place, even offline. Save them to your contacts in one tap.</span></div>
    <button class="pill danger" type="button" data-sos>Open</button></section>`;
}
function viewSection(id){
  const s = D.sections.find(x => x.id === id);
  if (id === "academics") return `${viewWeek()}${viewDue()}${toolsTile()}${viewDates()}
    <section class="io">${head("Links", "Classes and academics.", esc(s.intro))}<div class="grid">${D.items.filter(i => i.cat === id).map((it,i) => card(it,i)).join("")}</div></section>`;
  if (id === "fun") return `${viewEvents()}<section>${head("", "Clubs and the rec center.")}
    <div class="tile hours-tile"><div class="cl-head"><div><span class="eyebrow">O'Connor Rec Center</span><span class="cl-count">${esc(HOURS.status("rec").text)}</span></div></div>
    <table class="hours">${HOURS.week("rec").map(r => `<tr class="${r.today ? "today" : ""}"><td>${DAY[r.day]}${r.today ? " · today" : ""}</td><td>${esc(r.text)}</td></tr>`).join("")}</table>
    <p class="note">${esc(HOURS.rec.note)} Hours checked ${esc(monthLabel(HOURS.rec.checked))}. <a href="${HOURS.rec.url}" target="_blank" rel="noopener">Official hours ›</a></p></div>
    <div class="grid" style="margin-top:20px">${D.items.filter(i => i.cat === id).map((it,i) => card(it,i)).join("")}</div></section>`;
  const body = id === "map" ? D.buildings.map((b,i) => bCard(b,i)).join("") : D.items.filter(i => i.cat === id).map((it,i) => card(it,i)).join("");
  const related = id === "map" ? [] : [...new Set(D.items.filter(i => i.cat === id && i.g).map(i => i.g))];
  return `${id === "move" ? `<section class="tile near-tile" data-near-slot aria-label="Shuttles near you"></section>` + shuttleBoardHTML() : ""}${id === "safety" ? sosTile() : ""}<section>${id === "move" ? head("", "More ways to get around.") : ""}<div class="grid">${body}</div></section>
  ${id === "map" ? bento() : ""}
  ${related.length ? `<section class="io"><h3 class="subhead">How-to guides</h3><div class="grid">${related.map((g,i) => guideCard(g,i)).join("")}</div></section>` : ""}`;
}
function viewSearch(q){
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = h => words.every(w => h.includes(w));
  const score = (title, h) => hit(h) ? words.reduce((s,w) => s + (title.toLowerCase().includes(w) ? 3 : 1), 0) : -1;
  const items = D.items.map(it => [it, score(it.t, (it.t+" "+it.d+" "+(it.k||"")+" "+it.cat).toLowerCase())]).filter(x => x[1] >= 0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const guides = Object.keys(G).map(id => [id, score(G[id].title, (G[id].title+" "+G[id].who+" "+strip(G[id].steps.join(" "))+" "+(G[id].apps||[]).map(a=>a.name).join(" ")).toLowerCase())]).filter(x => x[1] >= 0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const blds = D.buildings.filter(b => hit((b[0]+" "+b[1]).toLowerCase()));
  const total = items.length + guides.length + blds.length;
  if (!total) return `<div class="empty">Nothing matches "${esc(q)}".<br>Try a simpler word like "shuttle", "food", "ID", "print" or a building name.</div>`;
  return `<section>${head("Search", `Results for “${esc(q)}”.`, `${total} found. Press Esc to clear.`)}
    ${guides.length ? `<h3 class="subhead">Guides</h3><div class="grid">${guides.slice(0,6).map((g,i) => guideCard(g,i,words)).join("")}</div>` : ""}
    ${items.length ? `<h3 class="subhead" style="margin-top:28px">Places and links</h3><div class="grid">${items.map((it,i) => card(it,i,words)).join("")}</div>` : ""}
    ${blds.length ? `<h3 class="subhead" style="margin-top:28px">Buildings</h3><div class="grid">${blds.map((b,i) => bCard(b,i,words)).join("")}</div>` : ""}</section>`;
}

/* ================= render ================= */
let io = null;
if ("IntersectionObserver" in window && !reduced()){
  document.documentElement.classList.add("js-io");
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin:"0px 0px -8% 0px", threshold:.05});
}
function renderTabs(q){
  $("#tabs").innerHTML = [["home","Today"], ...D.sections.map(s => [s.id, s.label]), ["guides","Guides"]]
    .map(([id,l]) => `<button class="tab" role="tab" type="button" data-tab="${id}" aria-selected="${!q && id===tab}">${esc(l)}</button>`).join("");
  $$(".bottombar button").forEach(b => b.classList.toggle("on", !q && b.dataset.go === tab));
  const sel = $(`.tab[aria-selected="true"]`); if (sel) sel.scrollIntoView({block:"nearest", inline:"center"});
}
function render(quiet = false){
  evShown = [];
  const q = $("#q").value.trim();
  document.body.dataset.view = q || tab === "home" ? "home" : "section"; // section pages open on their own photo banner
  renderTabs(q);
  $("#main").classList.toggle("calm", quiet);
  try {
    $("#main").innerHTML = q ? viewSearch(q) : tab === "home" ? viewHome() : (secBanner(tab) + (tab === "guides" ? viewGuides() : viewSection(tab)));
  } catch (err) {
    // Show a way out instead of an empty page.
    $("#main").innerHTML = `<div class="empty">Something did not load properly. <button class="pill primary" type="button" onclick="location.reload()">Reload</button></div>`;
    console.error(err);
    return;
  }
  $$("#main .io").forEach(el => el.classList.add("in")); // no scroll animations: content is simply there

  paintLive();
  clearInterval(shuttleTimer);
  if (tab === "move" && !q){ paintShuttles(); shuttleTimer = setInterval(() => { if (!document.hidden) paintShuttles(); }, 30000); }
  setSky(); heroCta();
}
function go(t, scroll = true){
  tab = t; $("#q").value = "";
  history.replaceState(null, "", t === "home" ? location.pathname : "#" + t);
  // Smooth cross-fade between screens where the browser supports it.
  if (document.startViewTransition && !reduced()) document.startViewTransition(() => render()); else render();
  if (scroll) t === "home" ? $(".tabs").scrollIntoView({behavior: reduced() ? "auto" : "smooth"}) : window.scrollTo({ top: 0 });
}

/* ================= toast / copy ================= */
let toastT;
function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200); }
async function copy(text){ try { await navigator.clipboard.writeText(text); toast("Copied " + text); } catch { toast(text); } }

/* ================= sheet (popup) ================= */
const sheet = $("#sheet"), sheetBody = $("#sheetBody");
let lastFocus = null;
function openSheet(html, cls = ""){
  if (!sheet.open) lastFocus = document.activeElement;
  sheetBody.innerHTML = html;
  sheet.className = "sheet " + cls;
  if (!sheet.open) sheet.showModal();
  sheetBody.scrollTop = 0;

  const f = sheetBody.querySelector("[autofocus], .primary, input, button, a"); if (f) f.focus({preventScroll:true});
}
function closeSheet(){
  if (!sheet.open) return;
  sheet.classList.add("closing");
  setTimeout(() => { sheet.close(); sheet.classList.remove("closing"); lastFocus?.focus?.({preventScroll:true}); }, reduced() ? 0 : 200);
}
sheet.addEventListener("click", e => { if (e.target === sheet) closeSheet(); });
sheet.addEventListener("cancel", e => { e.preventDefault(); closeSheet(); });

function callSheet(label, num){
  const red = /emergenc/i.test(label);
  openSheet(`<div class="call-sheet">
      <span class="call-ic ${red ? "red" : ""}">${svg("phone")}</span>
      <span class="eyebrow">Confirm call</span>
      <h2 id="sheetTitle">${esc(label)}</h2>
      <p class="num">${esc(num)}</p>
      <p class="note">Tap Call now to dial. On a laptop, dial this number on your phone.</p>
      <div class="sheet-actions">
        <a class="pill primary big ${red ? "danger" : ""}" href="${telOf(num)}" data-confirmed="1">${svg("phone")}Call now</a>
        <button class="pill secondary" type="button" data-copy="${esc(num)}">${svg("copy")}Copy number</button>
        <button class="pill ghost" type="button" data-close>Cancel</button>
      </div></div>`, "small");
}
function guideSheet(id){
  const g = G[id]; if (!g) return;
  const cid = Object.keys(CHECK).find(k => CHECK[k].g === id);
  const canTick = profile && cid && checklistIds(profile).includes(cid);
  openSheet(`
    <div class="g-hero"><span class="badge b-guide">${svg("guide")}</span></div>
    <div class="g-head"><span class="eyebrow">Guide · ${esc(g.time)}</span><h2 id="sheetTitle">${esc(g.title)}</h2><p class="note">For: ${esc(g.who)}</p></div>
    ${g.apps ? `<div class="apps">${g.apps.map(a => `<div><span>Get the <b>${esc(a.name)}</b> app</span><div class="stores">
        <a class="store" href="${esc(a.ios)}" target="_blank" rel="noopener">${svg("apple")}<span><small>Download on the</small>App Store</span></a>
        <a class="store" href="${esc(a.android)}" target="_blank" rel="noopener">${svg("play")}<span><small>Get it on</small>Google Play</span></a></div></div>`).join("")}</div>` : ""}
    <ol class="steps">${g.steps.map(s => `<li>${s}</li>`).join("")}</ol>
    ${g.tips ? `<div class="tips"><span class="eyebrow">Good to know</span><ul>${g.tips.map(t => `<li>${t}</li>`).join("")}</ul></div>` : ""}
    ${g.phones ? `<div class="g-phones">${g.phones.map(p => `<span class="phone"><b>${esc(p.t)}</b> ${esc(p.p)}<a class="mini call" href="${telOf(p.p)}" data-label="${esc(p.t)}" data-num="${esc(p.p)}">${svg("phone")}Call</a></span>`).join("")}</div>` : ""}
    <div class="sheet-actions">
      ${g.link ? `<a class="pill primary" href="${esc(g.link.u)}" target="_blank" rel="noopener">${esc(g.link.t)} ${svg("open")}</a>` : ""}
      ${canTick ? `<button class="pill secondary" type="button" data-tick="${cid}" data-close-after>${doneSet.has(cid) ? `${svg("check")}Done` : "Mark as done"}</button>` : ""}
      <button class="pill ghost" type="button" data-close>Close</button>
    </div>
    <p class="note" style="margin-top:14px">Steps out of date? <a href="${reportHref("Guide: " + g.title)}" data-feedback data-about="${esc("Guide: " + g.title)}">Report a problem</a></p>`);
}
// Phones: "More" holds every section that isn't in the bottom bar, plus tools. Safety comes first.
function moreSheet(){
  const sec = [["safety","Safety","safety"],["food","Food","food"],["health","Health","health"],["services","Services","services"],["map","Buildings","building"],["guides","Guides","guide"]];
  openSheet(`<div class="wiz-top"><span class="eyebrow">More</span><button class="iconx" type="button" data-close aria-label="Close">${svg("close")}</button></div>
    <h2 id="sheetTitle" class="sr-only">More</h2>
    <a class="more-sos" href="tel:4105167777" data-label="Campus emergency" data-num="410-516-7777">${svg("phone")}<span><b>Campus emergency</b><small>410-516-7777 · Homewood</small></span></a>
    <div class="more-grid">${sec.map(([id, l, ic]) => `<button type="button" class="more-item${id === "safety" ? " sos" : ""}" data-tab="${id}">${svg(ic)}<span>${l}</span></button>`).join("")}</div>
    <div class="more-list">
      <button type="button" data-tools="gpa">${svg("calc")}Study tools</button>
      <button type="button" data-sos>${svg("alert")}Emergency card</button>
      <button type="button" data-feedback>${svg("edit")}Send feedback</button>
      <a href="https://apply.jhu.edu/tours-and-events/" target="_blank" rel="noopener">${svg("map")}360° virtual tour</a>
      <button type="button" data-settings>${svg("services")}Settings and backup</button>
    </div>`);
}
function settingsSheet(){
  openSheet(`<div class="wiz-top"><span class="eyebrow">Settings</span><button class="iconx" type="button" data-close aria-label="Close">${svg("close")}</button></div>
    <h2 id="sheetTitle">Your data</h2>
    <p class="note">Your plan, classes and deadlines live only in this browser. <a href="privacy.html">Read the privacy note</a>.</p>
    <div class="sheet-actions" style="flex-direction:column">
      <button class="pill primary" type="button" data-wizard>${svg("edit")}Edit my plan</button>
      <button class="pill secondary" type="button" data-addclass>${svg("plus")}Add a class</button>
      <button class="pill secondary" type="button" data-canvas>${svg("link")}${due.feed ? "Change or disconnect Canvas" : "Connect Canvas"}</button>
      <button class="pill ghost" type="button" data-reset="classes">Remove all my classes</button>
      <button class="pill ghost" type="button" data-reset="all">Reset everything</button>
    </div>${window.BJB_TOOLS ? window.BJB_TOOLS.displayHTML() : ""}`, "small");
}
function confirmReset(kind){
  openSheet(`<div class="call-sheet"><span class="call-ic red">${svg("trash")}</span>
    <h2 id="sheetTitle">${kind === "all" ? "Reset everything?" : "Remove all classes?"}</h2>
    <p class="note">${kind === "all" ? "Your plan, classes, deadlines, checklist and favorites will be cleared from this browser." : "Your classes will be cleared from this browser."} This can't be undone.</p>
    <div class="sheet-actions"><button class="pill danger" type="button" data-reset-yes="${kind}">${kind === "all" ? "Reset everything" : "Remove classes"}</button><button class="pill ghost" type="button" data-close>Cancel</button></div></div>`, "small");
}

/* ================= setup wizard ================= */
let draft = null, step = 0;
const STEPS = ["About you","Your program","Getting around","Your classes","Interests"];
const chip = (name, value, label, type = "radio", checked = false) => `<label class="opt"><input type="${type}" name="${name}" value="${value}" ${checked ? "checked" : ""}><span>${label}</span></label>`;
function wizStepHTML(){
  const p = draft, has = (k, v) => Array.isArray(p[k]) ? p[k].includes(v) : p[k] === v;
  let body = "";
  if (step === 0) body = `
    <label class="field" for="w-name">What should we call you? <span class="opt-tag">Optional</span><input id="w-name" value="${esc(p.name||"")}" placeholder="First name" maxlength="30" autocomplete="given-name"></label>
    <fieldset><legend>Are you new to Hopkins?</legend><div class="opts">${chip("status","new","I'm new this year","radio",has("status","new"))}${chip("status","returning","I've been here before","radio",has("status","returning"))}</div></fieldset>`;
  if (step === 1) body = `
    <fieldset><legend>Your program</legend><div class="opts">${chip("level","undergrad","Undergraduate","radio",has("level","undergrad"))}${chip("level","masters","Master's","radio",has("level","masters"))}${chip("level","phd","PhD","radio",has("level","phd"))}${chip("level","other","Other","radio",has("level","other"))}</div></fieldset>
    <fieldset><legend>Your school</legend><div class="opts">${chip("school","wse","Engineering (Whiting)","radio",has("school","wse"))}${chip("school","ksas","Arts & Sciences (Krieger)","radio",has("school","ksas"))}${chip("school","other","Another school","radio",has("school","other"))}</div></fieldset>
    <fieldset><legend>Are you an international student (F-1 or J-1)?</legend><div class="opts">${chip("intl","yes","Yes","radio",p.intl === true)}${chip("intl","no","No","radio",p.intl === false)}</div></fieldset>`;
  if (step === 2) body = `
    <fieldset><legend>Where do you live?</legend><div class="opts">${chip("live","oncampus","On-campus housing","radio",has("live","oncampus"))}${chip("live","nearby","Off campus, near Homewood","radio",has("live","nearby"))}${chip("live","commute","Farther away, I commute","radio",has("live","commute"))}</div></fieldset>
    <fieldset><legend>How do you get around? <span class="opt-tag">Pick any</span></legend><div class="opts">${[["walk","Walk"],["shuttle","JHU shuttles"],["bus","City bus"],["bike","Bike or scooter"],["car","Car"]].map(([v,l]) => chip("travel",v,l,"checkbox",has("travel",v))).join("")}</div></fieldset>`;
  if (step === 3) body = `
    <button class="pill primary" type="button" data-import>${svg("upload")}Upload my SIS schedule</button>
    <p class="note">A PDF or screenshot of your SIS class schedule fills this in for you. Or add each class below. You can skip this and do it later.</p>
    <ul class="wiz-classes">${realClasses().map(c => `<li><span class="grow"><b>${esc(c.name)}</b> · ${c.days.map(d=>DAY[d].slice(0,3)).join(", ")} · ${fmt(c.start)} · ${esc(where(c))}</span><button class="mini danger" type="button" data-del="${c.id}">Remove</button></li>`).join("") || `<li class="note">No classes yet.</li>`}</ul>
    ${classForm("wc", null, true)}`;
  if (step === 4) body = `
    <fieldset><legend>What are you into? <span class="opt-tag">Pick any</span></legend><div class="opts">${[["fitness","Fitness & sports"],["clubs","Clubs & events"],["career","Jobs & internships"],["research","Research & study"],["arts","Arts & culture"],["explore","Exploring Baltimore"],["food","Good cheap food"],["wellbeing","Wellbeing"]].map(([v,l]) => chip("interests",v,l,"checkbox",has("interests",v))).join("")}</div></fieldset>
    <fieldset><legend>Food needs <span class="opt-tag">Optional</span></legend><div class="opts">${[["vegetarian","Vegetarian"],["vegan","Vegan"],["halal","Halal"],["kosher","Kosher"]].map(([v,l]) => chip("diet",v,l,"checkbox",has("diet",v))).join("")}</div></fieldset>`;
  return `<div class="wiz">
      <div class="wiz-top"><span class="eyebrow">Make it mine · Step ${step+1} of ${STEPS.length}</span><button class="iconx" type="button" data-close aria-label="Close setup">${svg("close")}</button></div>
      <div class="dots" aria-hidden="true">${STEPS.map((s,i) => `<span class="${i<=step?"on":""}"></span>`).join("")}</div>
      <h2 id="sheetTitle">${STEPS[step]}</h2>
      <div id="wizForm" class="wiz-body">${body}</div>
      <div class="sheet-actions wiz-nav">
        ${step > 0 ? `<button class="pill ghost" type="button" data-wiz="back">Back</button>` : `<span></span>`}
        <button class="pill primary" type="button" data-wiz="next">${step === STEPS.length - 1 ? `${svg("check")}Build my plan` : "Continue"}</button>
      </div></div>`;
}
function readWizStep(){
  const f = $("#wizForm"); if (!f) return;
  const val = n => f.querySelector(`input[name="${n}"]:checked`)?.value;
  const vals = n => [...f.querySelectorAll(`input[name="${n}"]:checked`)].map(i => i.value);
  if (step === 0){ draft.name = $("#w-name").value.trim(); draft.status = val("status") || draft.status; }
  if (step === 1){ draft.level = val("level") || draft.level; draft.school = val("school") || draft.school; const i = val("intl"); if (i) draft.intl = i === "yes"; }
  if (step === 2){ draft.live = val("live") || draft.live; draft.travel = vals("travel"); }
  if (step === 4){ draft.interests = vals("interests"); draft.diet = vals("diet"); }
}
function openWizard(){
  draft = Object.assign({status:"new", level:"", school:"", intl:undefined, live:"", travel:[], interests:[], diet:[]}, profile || {});
  step = 0; openSheet(wizStepHTML(), "wizard");
}
function wizGo(dir){
  readWizStep();
  if (dir === "next" && step === STEPS.length - 1){
    profile = Object.assign({}, draft); store.set("bjb-profile", profile);
    closeSheet(); tab = "home"; history.replaceState(null, "", location.pathname); render();
    toast(profile.name ? `Your plan is ready, ${profile.name}` : "Your plan is ready");
    setTimeout(() => $("#main").scrollIntoView({behavior: reduced() ? "auto" : "smooth"}), 250);
    return;
  }
  step += dir === "next" ? 1 : -1;
  sheetBody.innerHTML = wizStepHTML(); sheetBody.scrollTop = 0;
}

/* ================= schedule upload ================= */
let importFound = [], importFromWizard = false;
function importSheet(){
  openSheet(`<div class="wiz-top"><span class="eyebrow">Add your classes automatically</span><button class="iconx" type="button" data-close aria-label="Close">${svg("close")}</button></div>
    <h2 id="sheetTitle">Upload your SIS schedule</h2>
    <ol class="steps">
      <li>Open <a href="https://sis.jhu.edu" target="_blank" rel="noopener">SIS</a> and go to <b>Registration → Class Schedule</b>.</li>
      <li>Save it as a PDF (Print → Save as PDF), or take a screenshot.</li>
      <li>Choose the file below. It's read on your device and never uploaded.</li>
    </ol>
    <label class="drop" for="impFile">${svg("upload",'width="28" height="28"')}<b>Choose a PDF or screenshot</b><span class="note">PDF, PNG or JPG</span>
      <input id="impFile" type="file" accept="application/pdf,image/*" class="vh"></label>
    <label class="drop alt" for="impCam">${svg("camera",'width="22" height="22"')}<b>Take a photo of your screen</b>
      <input id="impCam" type="file" accept="image/*" capture="environment" class="vh"></label>
    <details class="paste"><summary>Or paste the schedule text</summary>
      <label for="impText" class="vh">Schedule text</label><textarea id="impText" rows="5" placeholder="Copy the class schedule table from SIS and paste it here"></textarea>
      <button class="pill secondary" type="button" id="impParse">Find my classes</button></details>
    <p class="status" id="impStatus" role="status" aria-live="polite"></p>`);
}
async function importFile(file){
  const st = $("#impStatus"), step = t => { if (st) st.textContent = t; };
  try {
    const text = await IMPORT.readFile(file, step);
    importPreview(IMPORT.parseSchedule(text, D.buildings.map(([b]) => b)), text);
  } catch (e) { console.error(e); step(e.message || "Couldn't read that file. Try a PDF from SIS, or paste the text instead."); }
}
function importPreview(found, raw){
  importFound = found;
  openSheet(`<div class="wiz-top"><span class="eyebrow">Check before saving</span><button class="iconx" type="button" data-close aria-label="Close">${svg("close")}</button></div>
    <h2 id="sheetTitle">${found.length ? `Found ${found.length} class${found.length > 1 ? "es" : ""}` : "No classes found"}</h2>
    <p class="note">${found.length ? "Fix anything that looks wrong, untick anything you don't want, then save." : "Try a clearer screenshot or a PDF saved from SIS, or paste the text."}</p>
    ${found.length ? `<div class="imp-list">${found.map((c, i) => `
      <fieldset class="imp-row" data-i="${i}">
        <legend class="vh">${esc(c.code)}</legend>
        <label class="chk"><input type="checkbox" name="keep" checked> <b>${esc(c.code)}${c.section ? "." + esc(c.section) : ""}</b></label>
        <label>Course name<input name="name" value="${esc(c.name)}" maxlength="70"></label>
        <div class="days" role="group" aria-label="Days for ${esc(c.code)}">${["Mon","Tue","Wed","Thu","Fri"].map((d, k) => `<label><input type="checkbox" name="d${k+1}" ${c.days.includes(k+1) ? "checked" : ""}><span>${d}</span></label>`).join("")}</div>
        <div class="row2"><label>Starts<input type="time" name="start" value="${esc(c.start)}"></label><label>Ends<input type="time" name="end" value="${esc(c.end)}"></label></div>
        <div class="row2"><label>Building<select name="bldg"><option value="">Online / not listed</option>${D.buildings.map(([b]) => `<option ${b === c.bldg ? "selected" : ""}>${esc(b)}</option>`).join("")}</select></label><label>Room<input name="room" value="${esc(c.room)}" maxlength="12"></label></div>
      </fieldset>`).join("")}</div>
      <div class="sheet-actions sticky-acts"><button class="pill primary" type="button" data-imp-save>${svg("check")}Save these classes</button><button class="pill ghost" type="button" data-close>Cancel</button></div>`
    : `<details class="paste" open><summary>What we could read</summary><pre class="raw">${esc((raw || "").slice(0, 1200)) || "(no text)"}</pre></details>
      <div class="sheet-actions"><button class="pill primary" type="button" data-import>Try another file</button><button class="pill secondary" type="button" data-addclass>Add a class by hand</button></div>`}`);
}
function saveImport(){
  const keep = [], bad = [];
  $$("#sheetBody .imp-row").forEach(row => {
    const f = n => row.querySelector(`[name="${n}"]`);
    if (!f("keep").checked) return;
    const c = importFound[+row.dataset.i];
    const item = { id: Date.now() + keep.length, code: c.code, name: f("name").value.trim() || c.code, days: [1,2,3,4,5].filter(d => f("d" + d).checked),
      start: f("start").value, end: f("end").value, bldg: f("bldg").value, room: f("room").value.trim(), mode: f("bldg").value ? "inperson" : "online", link: "" };
    if (!item.days.length || !item.start || !item.end || mins(item.end) <= mins(item.start)) bad.push(row); else keep.push(item);
  });
  $$("#sheetBody .imp-row").forEach(r => r.classList.toggle("bad", bad.includes(r)));
  if (bad.length){ toast("Add days and times for the highlighted classes, or untick them"); bad[0].scrollIntoView({ block: "center" }); return; }
  classes = classes.filter(c => !c.ex && !keep.some(k => k.code && k.code === c.code)).concat(keep);
  saveClasses(); toast(`Saved ${keep.length} class${keep.length === 1 ? "" : "es"}`);
  if (importFromWizard){ importFromWizard = false; sheet.className = "sheet wizard"; sheetBody.innerHTML = wizStepHTML(); sheetBody.scrollTop = 0; return; }
  closeSheet(); go("academics");
}

/* ================= Canvas + deadlines ================= */
function canvasSheet(){
  openSheet(`<div class="wiz-top"><span class="eyebrow">Canvas deadlines</span><button class="iconx" type="button" data-close aria-label="Close">${svg("close")}</button></div>
    <h2 id="sheetTitle">Connect Canvas</h2>
    <p class="note">Your private calendar link lists your assignments. It is not your password and can't change anything in Canvas.</p>
    <ol class="steps">
      <li>Open <a href="https://canvas.jhu.edu/calendar" target="_blank" rel="noopener">Canvas → Calendar</a> on a computer.</li>
      <li>At the bottom right, click <b>Calendar Feed</b>.</li>
      <li>Copy the link and paste it here.</li>
    </ol>
    <form id="canvasForm" class="addc">
      <label for="cvFeed">Calendar Feed link<input id="cvFeed" type="url" inputmode="url" required placeholder="https://canvas.jhu.edu/feeds/calendars/user_…" value="${esc(due.feed)}"></label>
      <div class="sheet-actions"><button class="pill primary" type="submit">${svg("link")}Connect</button>${due.feed ? `<button class="pill ghost" type="button" data-disconnect>Disconnect</button>` : ""}</div>
      <p class="status" id="cvStatus" role="status" aria-live="polite"></p>
    </form>
    <details class="paste" open><summary>Import a calendar file on this device</summary>
      <p class="note">Open the Calendar Feed link in your browser. It downloads a file ending in <b>.ics</b>. Choose that file here. Re-upload it whenever you want fresh deadlines.</p>
      <label class="drop alt" for="cvFile">${svg("upload",'width="22" height="22"')}<b>Choose the .ics file</b><input id="cvFile" type="file" accept=".ics,text/calendar" class="vh"></label>
    </details>
    <p class="note">Link sync sends the private link to the Blue Jay Buddy helper on each refresh. File import stays in this browser and replaces link sync. <a href="privacy.html">Privacy</a></p>`);
}
function dueSheet(){
  const d = new Date(Date.now() + 864e5); d.setHours(23, 59, 0, 0);
  const local = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  openSheet(`<div class="wiz-top"><span class="eyebrow">Your own deadline</span><button class="iconx" type="button" data-close aria-label="Close">${svg("close")}</button></div>
    <h2 id="sheetTitle">Add a deadline</h2>
    <form id="dueForm" class="addc">
      <label for="dTitle">What's due<input id="dTitle" required maxlength="80" placeholder="e.g. Problem set 4"></label>
      <label for="dCourse">Course <span class="note">optional</span><input id="dCourse" maxlength="40" placeholder="e.g. Applied Stats" list="dCourses"></label>
      <datalist id="dCourses">${[...new Set(realClasses().map(c => c.name))].map(n => `<option value="${esc(n)}">`).join("")}</datalist>
      <label for="dWhen">Due<input id="dWhen" type="datetime-local" required value="${local}"></label>
      <div class="sheet-actions"><button class="pill primary" type="submit">${svg("plus")}Add deadline</button><button class="pill ghost" type="button" data-close>Cancel</button></div>
    </form>`, "small");
}
document.addEventListener("submit", async e => {
  if (e.target.id === "canvasForm"){
    e.preventDefault();
    const st = $("#cvStatus"), link = $("#cvFeed").value.trim();
    try { CANVAS.checkFeed(link); } catch (err) { st.textContent = err.message; return; }
    st.textContent = "Connecting to Canvas…";
    try {
      const items = await CANVAS.fetchFeed(link);
      Object.assign(due, { feed: link, items, last: Date.now(), error: "" }); saveDue();
      closeSheet(); toast(`Connected · ${items.filter(i => i.assignment).length} assignments found`); go(tab === "home" ? "home" : "academics", false); render(true);
    } catch (err) {
      st.innerHTML = err.offline ? `Couldn't reach Canvas from here right now. Use <b>Upload the calendar file</b> below instead.` : esc(err.message);
      $("#sheetBody details.paste")?.setAttribute("open", "");
    }
  }
  if (e.target.id === "dueForm"){
    e.preventDefault();
    const when = new Date($("#dWhen").value);
    if (isNaN(when)) return;
    due.manual.push({ uid: "m" + Date.now(), title: $("#dTitle").value.trim(), course: $("#dCourse").value.trim(), due: when.toISOString(), src: "manual" });
    saveDue(); closeSheet(); toast("Deadline added"); render(true);
  }
});
document.addEventListener("change", async e => {
  if (e.target.id === "impFile" || e.target.id === "impCam"){ const f = e.target.files?.[0]; if (f) importFile(f); }
  if (e.target.id === "cvFile"){
    const f = e.target.files?.[0]; if (!f) return;
    try { const items = CANVAS.parseICS(await f.text()); Object.assign(due, { feed: "", items, last: Date.now(), error: "" }); saveDue(); closeSheet(); toast(`${items.filter(i => i.assignment).length} assignments added`); render(true); }
    catch (err) { $("#cvStatus").textContent = err.message; }
  }
});
document.addEventListener("click", e => {
  if (e.target.id === "impParse"){ const t = $("#impText").value; importPreview(IMPORT.parseSchedule(t, D.buildings.map(([b]) => b)), t); }
  if (e.target.closest("[data-disconnect]")){ Object.assign(due, { feed: "", items: [], last: 0, error: "" }); saveDue(); closeSheet(); toast("Canvas disconnected"); render(true); }
});

/* ================= reminders ================= */
// 1) Calendar reminders: a .ics file with alerts 24 hours and 2 hours before each deadline. Works on any phone today.
// 2) Phone notifications: Web Push through Blue Jay Buddy's Netlify helper, when it's available.
function exportDueICS(){
  const list = upcoming(60).filter(d => new Date(d.due) > Date.now());
  if (!list.length){ toast("No upcoming deadlines to add"); return; }
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""), z = iso => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const clean = s => String(s || "").replace(/[,;\\]/g, " ").replace(/\n/g, " ");
  const L = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Blue Jay Buddy//Deadlines//EN","CALSCALE:GREGORIAN","X-WR-CALNAME:Blue Jay Buddy deadlines"];
  list.forEach(d => {
    const end = new Date(d.due), start = new Date(end.getTime() - 30 * 6e4);
    L.push("BEGIN:VEVENT", `UID:bjb-due-${clean(d.uid).replace(/\s/g, "")}@bluejaybuddy`, `DTSTAMP:${stamp}`, `DTSTART:${z(start)}`, `DTEND:${z(end)}`,
      `SUMMARY:Due: ${clean(d.title)}`, d.course ? `DESCRIPTION:${clean(d.course)}` : "", d.url ? `URL:${d.url}` : "",
      "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:Due tomorrow: ${clean(d.title)}`,"TRIGGER;RELATED=END:-P1D","END:VALARM",
      "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:Due in 2 hours: ${clean(d.title)}`,"TRIGGER;RELATED=END:-PT2H","END:VALARM", "END:VEVENT");
  });
  L.push("END:VCALENDAR");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([L.filter(Boolean).join("\r\n")], { type: "text/calendar" })); a.download = "deadline-reminders.ics";
  document.body.appendChild(a); a.click(); a.remove();
  toast(`${list.length} deadline${list.length > 1 ? "s" : ""} with reminders downloaded`);
}
let push = store.get("bjb-push", { on: false, endpoint: "" });
async function checkHealth(){
  if (live.health) return live.health;
  try { const r = await fetch(`${CANVAS.API}/api/health`, { cache: "no-store" }); live.health = r.ok ? await r.json() : { push: false }; }
  catch { live.health = { push: false }; }
  return live.health;
}
const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const b64u = b => { const p = "=".repeat((4 - b.length % 4) % 4), s = atob((b + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...s].map(c => c.charCodeAt(0))); };
function pushItems(){ return upcoming(60).filter(d => new Date(d.due) > Date.now()).map(d => ({ id: d.uid, title: d.title, course: d.course || "", due: d.due })); }
async function enablePush(){
  const h = await checkHealth();
  if (!h.push || !h.publicKey){ toast("Phone notifications aren't switched on yet. Use calendar reminders for now."); return; }
  if (!pushSupported()){ toast("This browser can't show notifications. On iPhone, add Blue Jay Buddy to your Home Screen first."); return; }
  if (await Notification.requestPermission() !== "granted"){ toast("Notifications are blocked. Allow them in your browser settings."); return; }
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(h.publicKey) });
  const r = await fetch(`${CANVAS.API}/api/push`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ subscription: sub.toJSON(), items: pushItems() }) });
  if (!r.ok){ toast("Couldn't turn on notifications. Try again later."); return; }
  push = { on: true, endpoint: sub.endpoint }; store.set("bjb-push", push);
  toast("Notifications on: 24 hours and 2 hours before each deadline");
}
async function disablePush(){
  try {
    const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
    await fetch(`${CANVAS.API}/api/push/off`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ endpoint: push.endpoint || sub?.endpoint }) });
    await sub?.unsubscribe();
  } catch {}
  push = { on: false, endpoint: "" }; store.set("bjb-push", push); toast("Notifications off");
}
let pushSyncT;
function syncPushSoon(){ // keep the server's copy of deadlines current
  if (!push.on) return;
  clearTimeout(pushSyncT);
  pushSyncT = setTimeout(async () => {
    try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (!sub) return;
      await fetch(`${CANVAS.API}/api/push`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ subscription: sub.toJSON(), items: pushItems() }) }); } catch {}
  }, 1500);
}
async function remindersSheet(){
  const h = await checkHealth(), canPush = h.push && pushSupported();
  openSheet(`<div class="wiz-top"><span class="eyebrow">Deadline reminders</span><button class="iconx" type="button" data-close aria-label="Close">${svg("close")}</button></div>
    <h2 id="sheetTitle">Never miss a deadline.</h2>
    <div class="rem-opt">
      <span class="ctx-ic">${svg("cal")}</span><div><b>Calendar reminders</b><span>Adds your upcoming deadlines to your phone's calendar with alerts 24 hours and 2 hours before. Works on every phone. Download again when new deadlines appear.</span></div>
      <button class="pill primary" type="button" data-ics-due>${svg("cal")}Add to calendar</button></div>
    <div class="rem-opt">
      <span class="ctx-ic">${svg("bell")}</span><div><b>Phone notifications</b><span>${canPush ? "Blue Jay Buddy sends a notification 24 hours and 2 hours before each deadline, even when the app is closed. Only titles and due times are sent." : h.push ? "This browser can't show notifications. On iPhone, add Blue Jay Buddy to your Home Screen first (Share → Add to Home Screen), then open it from there." : "Coming soon. Use calendar reminders for now."}</span></div>
      ${canPush ? (push.on ? `<button class="pill ghost" type="button" data-push-off>Turn off</button>` : `<button class="pill secondary" type="button" data-push-on>${svg("bell")}Turn on</button>`) : ""}</div>`, "small");
}

/* ================= calendar export ================= */
function exportICS(){
  const real = realClasses();
  if (!real.length){ toast("Add your own classes first"); return; }
  const until = (store.get("bjb-until","2026-12-11")).replace(/-/g,"");
  const BY = ["SU","MO","TU","WE","TH","FR","SA"], pad = n => String(n).padStart(2,"0");
  const stamp = new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"");
  const clean = s => String(s).replace(/[,;\\]/g," ");
  const first = days => { const d = new Date(); for (let i=0;i<7;i++){ const x = new Date(d); x.setDate(d.getDate()+i); if (days.includes(x.getDay())) return x; } return d; };
  const L = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Blue Jay Buddy//EN","CALSCALE:GREGORIAN",
    "BEGIN:VTIMEZONE","TZID:America/New_York","BEGIN:DAYLIGHT","TZOFFSETFROM:-0500","TZOFFSETTO:-0400","TZNAME:EDT","DTSTART:19700308T020000","RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU","END:DAYLIGHT",
    "BEGIN:STANDARD","TZOFFSETFROM:-0400","TZOFFSETTO:-0500","TZNAME:EST","DTSTART:19701101T020000","RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU","END:STANDARD","END:VTIMEZONE"];
  real.forEach(c => {
    const f = first(c.days), ymd = `${f.getFullYear()}${pad(f.getMonth()+1)}${pad(f.getDate())}`;
    L.push("BEGIN:VEVENT",`UID:bjb-${c.id}@bluejaybuddy`,`DTSTAMP:${stamp}`,`DTSTART;TZID=America/New_York:${ymd}T${c.start.replace(":","")}00`,
      `DTEND;TZID=America/New_York:${ymd}T${c.end.replace(":","")}00`,`RRULE:FREQ=WEEKLY;BYDAY=${c.days.map(d=>BY[d]).join(",")};UNTIL=${until}T235959Z`,
      `SUMMARY:${clean(c.name)}`,`LOCATION:${clean(c.mode === "online" ? "Online" : c.bldg + (c.room ? " " + c.room : ""))}`);
    if (c.link) L.push(`URL:${safeUrl(c.link)}`, `DESCRIPTION:Join: ${clean(safeUrl(c.link))}`);
    L.push("END:VEVENT");
  });
  L.push("END:VCALENDAR");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([L.join("\r\n")], {type:"text/calendar"})); a.download = "my-jhu-classes.ics";
  document.body.appendChild(a); a.click(); a.remove();
  openSheet(`<div class="call-sheet"><span class="call-ic ok">${svg("check")}</span><h2 id="sheetTitle">Calendar file downloaded</h2>
    <ol class="steps"><li><b>iPhone or Mac:</b> open the file and tap <b>Add All</b>.</li><li><b>Google Calendar:</b> on a computer, open Settings → Import &amp; export → Import, and choose the file.</li><li><b>Outlook:</b> open the file, or use Add calendar → Upload from file.</li></ol>
    <div class="sheet-actions"><button class="pill primary" type="button" data-close>Done</button></div></div>`, "small");
}

/* ================= events ================= */
// Calls always ask first: the first tap opens a confirm popup; "Call now" inside it dials.
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="tel:"]');
  if (a && !a.dataset.confirmed){
    e.preventDefault();
    const label = a.dataset.label || a.textContent.trim() || "this number";
    const num = a.dataset.num || a.getAttribute("href").slice(4).replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3");
    callSheet(label, num);
  } else if (a && a.dataset.confirmed){ setTimeout(closeSheet, 500); }
}, true);

document.addEventListener("change", e => {
  const r = e.target.closest('input[type="radio"][name$="-mode"]'); if (!r) return;
  const f = r.closest("form");
  f.querySelector('[data-show="place"]').hidden = r.value === "online";
  f.querySelector('[data-show="link"]').hidden = r.value === "inperson";
});

document.addEventListener("click", e => {
  const T = sel => e.target.closest(sel);
  let el;
  if ((el = T("[data-close]"))){ closeSheet(); return; }
  if ((el = T("[data-wizard]"))){ e.preventDefault(); openWizard(); return; }
  if ((el = T("[data-wiz]"))){ wizGo(el.dataset.wiz); return; }
  if ((el = T("[data-guide]"))){ guideSheet(el.dataset.guide); return; }
  if ((el = T("[data-settings]"))){ settingsSheet(); return; }
  if ((el = T("[data-addclass]"))){ classSheet(null); return; }
  if ((el = T("[data-edit]"))){ const c = classes.find(x => String(x.id) === el.dataset.edit); if (c) classSheet(c.ex ? null : c); return; }
  if ((el = T("[data-reset]"))){ confirmReset(el.dataset.reset); return; }
  if ((el = T("[data-reset-yes]"))){
    if (el.dataset.resetYes === "all"){ ["bjb-profile","bjb-favs","bjb-done","bjb-classes","bjb-until","bjb-due"].forEach(store.del); profile = null; favs = new Set(); doneSet = new Set(); due = { feed: "", items: [], manual: [], done: [], last: 0, error: "" }; }
    else store.set("bjb-classes", []);
    classes = store.get("bjb-classes", null) ?? [];
    if (el.dataset.resetYes === "all") classes = [];
    closeSheet(); render(); toast("Done. Fresh start."); return;
  }
  if ((el = T("[data-tab]"))){ e.preventDefault(); if (sheet.open) closeSheet(); go(el.dataset.tab); return; }
  if ((el = T("[data-go]"))){
    const w = el.dataset.go;
    if (sheet.open) closeSheet();
    if (w === "week") go("academics");
    else if (w === "more") moreSheet();
    else if (w === tab) window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }); // tap the current tab again to jump to the top
    else go(w);
    return;
  }
  if ((el = T("[data-copy]"))){ e.preventDefault(); copy(el.dataset.copy); return; }
  if ((el = T("[data-tick]"))){
    const id = el.dataset.tick, on = !doneSet.has(id);
    on ? doneSet.add(id) : doneSet.delete(id); store.set("bjb-done", [...doneSet]);
    if (on) toast("Nice, one more done");
    if (el.hasAttribute("data-close-after")) closeSheet();
    else if (sheet.open && $("#sheetBody .cl.full")) checklistSheet();
    if (tab === "home" && !$("#q").value) render(true);
    return;
  }
  if ((el = T("[data-fav]"))){
    const id = el.dataset.fav, on = !favs.has(id);
    on ? favs.add(id) : favs.delete(id); store.set("bjb-favs", [...favs]);
    el.setAttribute("aria-pressed", on); el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
    toast(on ? "Pinned to your home screen" : "Removed from favorites");
    if (tab === "home" && !$("#q").value) setTimeout(() => render(true), 300);
    return;
  }
  if ((el = T("[data-del]"))){
    classes = classes.filter(x => String(x.id) !== el.dataset.del && !x.ex);
    saveClasses(); toast("Class removed");
    if (sheet.open && sheet.classList.contains("wizard")) sheetBody.innerHTML = wizStepHTML();
    else { if (sheet.open) closeSheet(); render(true); }
    return;
  }
  if ((el = T("[data-import]"))){ e.preventDefault(); if (sheet.open && sheet.classList.contains("wizard")) { importFromWizard = true; readWizStep(); } else if (!sheet.open) importFromWizard = false; importSheet(); return; }
  if ((el = T("[data-canvas]"))){ canvasSheet(); return; }
  if ((el = T("[data-adddue]"))){ dueSheet(); return; }
  if ((el = T("[data-sync]"))){ syncCanvas(false); return; }
  if ((el = T("[data-checklist]"))){ checklistSheet(); return; }
  if ((el = T("[data-done]"))){
    const id = el.dataset.done, on = !due.done.includes(id);
    due.done = on ? [...due.done, id] : due.done.filter(x => x !== id); saveDue();
    el.setAttribute("aria-pressed", on); if (on) toast("Done. One less thing.");
    setTimeout(() => render(true), 250); return;
  }
  if ((el = T("[data-imp-save]"))){ saveImport(); return; }
  if ((el = T("[data-dates]"))){ go("academics", false); setTimeout(() => $("#dates")?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" }), 60); return; }
  if ((el = T("[data-evcat]"))){ store.set("bjb-evcat", el.dataset.evcat); render(true); return; }
  if ((el = T("[data-foodonly]"))){ store.set("bjb-food", !store.get("bjb-food", false)); render(true); return; }
  if ((el = T("[data-route]"))){ shuttleRoute = +el.dataset.route; store.set("bjb-route", shuttleRoute); $$(".route-chip").forEach(b => b.setAttribute("aria-selected", b === el)); $("#shuttleStops").innerHTML = `<p class="note">Loading live arrivals…</p>`; paintShuttles(); const m = $("#shuttleMap"); if (m && !m.hidden){ m.dataset.fit = ""; window.BJB_TOOLS?.drawMap(shuttleRoute); } return; }
  if ((el = T("[data-reminders]"))){ remindersSheet(); return; }
  if ((el = T("[data-ics-due]"))){ exportDueICS(); return; }
  if ((el = T("[data-push-on]"))){ enablePush().then(() => remindersSheet()); return; }
  if ((el = T("[data-push-off]"))){ disablePush().then(() => remindersSheet()); return; }
  if (T("#icsBtn")) exportICS();
  if (T("#searchBtn")){ document.body.dataset.view = "home"; window.scrollTo({top:0, behavior: reduced() ? "auto" : "smooth"}); setTimeout(() => $("#q").focus(), 300); }
});

document.addEventListener("submit", e => {
  const f = e.target.closest("[data-classform]"); if (!f) return;
  e.preventDefault();
  const px = f.dataset.classform, g = id => document.getElementById(`${px}-${id}`), msg = f.querySelector(".msg");
  const mode = f.querySelector(`input[name="${px}-mode"]:checked`)?.value || "inperson";
  const days = [1,2,3,4,5].filter(d => g("d"+d).checked);
  if (!days.length){ msg.textContent = "Pick at least one day."; return; }
  if (mins(g("end").value) <= mins(g("start").value)){ msg.textContent = "The end time must be after the start time."; return; }
  const link = g("link").value.trim();
  if (link && !/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}/i.test(link)){ msg.textContent = "That meeting link doesn't look right. Paste the full link."; return; }
  if (g("until")) store.set("bjb-until", g("until").value);
  const data = {name:g("name").value.trim(), mode, days, start:g("start").value, end:g("end").value,
    bldg: mode === "online" ? "" : g("bldg").value, room: mode === "online" ? "" : g("room").value.trim(), link: mode === "inperson" ? "" : link};
  classes = classes.filter(c => !c.ex);
  if (f.dataset.editing){ const c = classes.find(x => String(x.id) === f.dataset.editing); Object.assign(c, data); toast("Changes saved"); }
  else { classes.push(Object.assign({id:Date.now()}, data)); toast(`Added ${data.name}`); }
  saveClasses();
  if (px === "wc"){ sheetBody.innerHTML = wizStepHTML(); }
  else { closeSheet(); if (tab !== "academics") go("academics"); else render(true); }
});

let tmr;
$("#q").addEventListener("input", () => { clearTimeout(tmr); tmr = setTimeout(() => { render(); }, 120); });
$("#q").addEventListener("keydown", e => {
  if (e.key === "Escape"){ $("#q").value = ""; render(); $("#q").blur(); }
  if (e.key === "Enter"){ $(".tabs").scrollIntoView({behavior: reduced() ? "auto" : "smooth"}); $("#q").blur(); }
});
document.addEventListener("keydown", e => {
  if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !sheet.open){ e.preventDefault(); window.scrollTo({top:0, behavior:"smooth"}); $("#q").focus(); }
});
window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (validTabs.includes(h) && h !== tab){ tab = h; render(); } });

/* ================= boot ================= */
renderQuick(); render();
// First visit on a new phone or computer: ask the person to personalise before anything else.
// (Recognised per device with browser storage; no IP addresses or accounts.) If they skip, ask again on their next day of use.
if (!profile && store.get("bjb-asked", "") !== new Date().toDateString()){
  store.set("bjb-asked", new Date().toDateString()); store.set("bjb-welcomed", true);
  setTimeout(() => {
    if (sheet.open || profile) return;
    openSheet(`<div class="call-sheet welcome">
      <img class="welcome-logo" src="assets/logo-dark@2x.png" alt="Blue Jay Buddy" width="260" height="91">
      <h2 id="sheetTitle">First, let's make it yours</h2>
      <p>Tell Blue Jay Buddy your program, your classes and how you get around. You'll get your next class, deadlines, the right shuttles and a checklist made for you.</p>
      <p class="note">Takes about a minute. No login, and it stays on this device.</p>
      <div class="sheet-actions"><button class="pill primary big" type="button" data-wizard>${svg("sparkle")}Personalise it</button>
      <button class="pill ghost" type="button" data-close>Skip for now</button></div></div>`, "small");
  }, 350);
}
// Live data: weather every 20 min, JHMI every 30 s while Today is open, events every 30 min.
refreshLive();
setInterval(() => { if (!document.hidden && tab === "home") refreshLive(["jhmi"]); }, 30000);
setInterval(() => { if (!document.hidden) refreshLive(["wx", "events"]); }, 20 * 6e4);
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshLive(tab === "home" ? ["jhmi", "wx"] : ["wx"]); });
// Refresh Canvas deadlines when the app opens (at most every 30 minutes).
if (due.feed && Date.now() - due.last > 30 * 6e4) syncCanvas(true);
// Privacy-friendly usage count: one anonymous ping per browser per day. Nothing about the person is sent.
(() => {
  if (location.hostname.endsWith(".github.io")) return;
  const today = new Date().toISOString().slice(0, 10);
  if (store.get("bjb-ping", "") === today || !CANVAS || navigator.doNotTrack === "1") return;
  store.set("bjb-ping", today);
  fetch(`${CANVAS.API}/api/hit`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan: !!profile }), keepalive: true }).catch(() => {});
})();
setInterval(() => { if ((tab === "home" || tab === "academics") && !$("#q").value && !sheet.open && !document.activeElement.closest?.("form")) render(true); }, 60000);
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
window.BJB_APP = { openSheet, closeSheet, svg, toast, route: () => shuttleRoute, events: () => evShown };
})();
