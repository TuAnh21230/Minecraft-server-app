const FIREBASE_CONFIG = {
  apiKey: "AIzaSyD3vebRcHJEcGmrxzhx29G7RF_idbGCBAc",
  authDomain: "minecraft-server-app.firebaseapp.com",
  databaseURL: "https://minecraft-server-app-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "minecraft-server-app",
  storageBucket: "minecraft-server-app.firebasestorage.app",
  messagingSenderId: "751482667825",
  appId: "1:751482667825:web:5d67c62dd8a115637b2610",
  measurementId: "G-PBYKVSP67L"
};

const DEFAULT_CFG = {
  fbUrl: FIREBASE_CONFIG.databaseURL,
  fbPath: "mc/gh_token",
  fbAuth: "",
  ghOwner: "TuAnh21230",
  ghRepo: "Minecraft-server-app",
  ghBranch: "main",
  ghPath: "mc-data.json"
};

const DEFAULT_DATA = {
  servers: ["Lobby", "Survival"],
  folders: ["Chung", "Economy", "Security"],
  plugins: [],
  globalNotes: ""
};

const AI_MODELS = [
  { id: "gemini-2.5-pro", provider: "gemini", name: "Gemini 2.5 Pro", tag: "Google • Mạnh nhất" },
  { id: "gemini-2.5-flash", provider: "gemini", name: "Gemini 2.5 Flash", tag: "Google • Nhanh" },
  { id: "gpt-4.1", provider: "openai", name: "GPT-4.1", tag: "OpenAI • Code tốt" },
  { id: "gpt-4o", provider: "openai", name: "GPT-4o", tag: "OpenAI • Đa năng" },
  { id: "o3-mini", provider: "openai", name: "o3-mini", tag: "OpenAI • Suy luận" },
  { id: "claude-sonnet-4-20250514", provider: "anthropic", name: "Claude Sonnet 4", tag: "Anthropic • Code đỉnh" },
  { id: "claude-3-7-sonnet-latest", provider: "anthropic", name: "Claude 3.7 Sonnet", tag: "Anthropic • Suy luận" },
  { id: "deepseek-chat", provider: "deepseek", name: "DeepSeek V3", tag: "DeepSeek • Rẻ & mạnh" },
  { id: "deepseek-reasoner", provider: "deepseek", name: "DeepSeek R1", tag: "DeepSeek • Suy luận" },
  { id: "llama-3.3-70b-versatile", provider: "groq", name: "Llama 3.3 70B", tag: "Groq • Siêu nhanh" },
  { id: "grok-3", provider: "xai", name: "Grok 3", tag: "xAI • Mới nhất" },
  { id: "mistral-large-latest", provider: "mistral", name: "Mistral Large", tag: "Mistral • Châu Âu" },
  { id: "qwen-2.5-coder-32b-instruct", provider: "openrouter", name: "Qwen 2.5 Coder 32B", tag: "OpenRouter • Chuyên code" },
  { id: "custom", provider: "custom", name: "Custom Model", tag: "Endpoint riêng" }
];

const PROVIDER_URLS = {
  openai: "https://api.openai.com/v1/chat/completions",
  deepseek: "https://api.deepseek.com/v1/chat/completions",
  groq: "https://api.groq.com/openai/v1/chat/completions",
  xai: "https://api.x.ai/v1/chat/completions",
  mistral: "https://api.mistral.ai/v1/chat/completions",
  openrouter: "https://openrouter.ai/api/v1/chat/completions",
  anthropic: "https://api.anthropic.com/v1/messages"
};

function getData() {
  return JSON.parse(localStorage.getItem("mc_data") || "null") || structuredClone(DEFAULT_DATA);
}
function setData(d) { localStorage.setItem("mc_data", JSON.stringify(d)); }
function getCfg() { return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem("mc_cfg") || "{}") }; }
function setCfg(c) { localStorage.setItem("mc_cfg", JSON.stringify(c)); }
function genId() { return "PLG-" + Math.random().toString(36).substring(2, 8).toUpperCase(); }

function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.style.cssText = "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#2563eb;color:#fff;padding:8px 14px;border-radius:8px;font-size:12px;z-index:99";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(window._t);
  window._t = setTimeout(() => el.style.display = "none", 2200);
}

async function fetchGitHubTokenFromFirebase() {
  const cfg = getCfg();
  const base = (cfg.fbUrl || "").replace(/\/+$/, "");
  if (!base) throw new Error("Chưa có Firebase DB URL");
  const path = (cfg.fbPath || "mc/gh_token").replace(/^\/+/, "");
  const auth = cfg.fbAuth ? `?auth=${encodeURIComponent(cfg.fbAuth)}` : "";
  const r = await fetch(`${base}/${path}.json${auth}`);
  if (!r.ok) throw new Error("Firebase HTTP " + r.status);
  const val = await r.json();
  const token = typeof val === "string" ? val : (val?.token || val?.ghToken || "");
  if (!token) throw new Error("Không tìm thấy token trên Firebase");
  cfg.ghToken = token;
  setCfg(cfg);
  return token;
}

async function ghPull() {
  const cfg = getCfg();
  const token = cfg.ghToken || await fetchGitHubTokenFromFirebase();
  const path = cfg.ghPath || "mc-data.json";
  const branch = encodeURIComponent(cfg.ghBranch || "main");
  const r = await fetch(`https://api.github.com/repos/${cfg.ghOwner}/${cfg.ghRepo}/contents/${path}?ref=${branch}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!r.ok) throw new Error("GitHub HTTP " + r.status);
  const j = await r.json();
  const d = JSON.parse(decodeURIComponent(escape(atob(j.content.replace(/\n/g, "")))));
  setData(d);
  return d;
}

async function ghPush() {
  const cfg = getCfg();
  const token = cfg.ghToken || await fetchGitHubTokenFromFirebase();
  const path = cfg.ghPath || "mc-data.json";
  const branch = cfg.ghBranch || "main";
  const url = `https://api.github.com/repos/${cfg.ghOwner}/${cfg.ghRepo}/contents/${path}`;
  let sha;
  const g = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (g.ok) sha = (await g.json()).sha;
  const body = {
    message: "Sync Minecraft Server",
    branch,
    content: btoa(unescape(encodeURIComponent(JSON.stringify(getData(), null, 2)))),
    ...(sha ? { sha } : {})
  };
  const r = await fetch(url, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error("GitHub HTTP " + r.status);
}
