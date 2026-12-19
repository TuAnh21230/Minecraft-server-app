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
  ghPath: "mc-data.json",
  ghToken: ""
};

const DEFAULT_DATA = {
  servers: ["Lobby", "Survival"],
  folders: ["Chung", "Economy", "Security"],
  plugins: [],
  globalNotes: "",
  noteColumns: [
    { id: "todo", title: "Cần làm", cards: [] },
    { id: "doing", title: "Đang làm", cards: [] },
    { id: "done", title: "Đã xong", cards: [] }
  ]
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

const MIME_PREFIX_MAP = [
  ["image/", "images"],
  ["video/", "videos"],
  ["audio/", "audio"],
  ["text/", "docs"],
  ["application/pdf", "docs"],
  ["application/json", "code"],
  ["application/javascript", "code"],
  ["application/zip", "archives"],
  ["application/x-tar", "archives"],
  ["application/x-7z-compressed", "archives"]
];

const EXT_GROUPS = {
  app: new Set(["apk", "aab", "ipa", "xapk", "exe", "msi", "deb", "rpm"]),
  mods: new Set([
    "mcpack", "mcaddon", "mcworld", "mctemplate",
    "mrpack", "litematic", "schematic", "schem", "nbt", "fabric", "forge"
  ]),
  plugins: new Set(["jar", "sk", "yml", "yaml", "toml"]),
  images: new Set(["png", "jpg", "jpeg", "webp", "gif", "bmp", "svg", "ico", "heic", "avif"]),
  videos: new Set(["mp4", "mkv", "mov", "avi", "webm", "flv", "m4v"]),
  audio: new Set(["mp3", "wav", "ogg", "m4a", "flac", "aac", "opus"]),
  docs: new Set(["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "md", "csv", "rtf"]),
  code: new Set(["js", "ts", "jsx", "tsx", "html", "css", "json", "xml", "py", "kt", "java", "php", "sh", "sql"]),
  archives: new Set(["zip", "rar", "7z", "tar", "gz", "bz2", "xz"])
};

function encodeUtf8Base64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function decodeUtf8Base64(b64) {
  const bin = atob(b64.replace(/\n/g, ""));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function getData() {
  const raw = JSON.parse(localStorage.getItem("mc_data") || "null");
  const base = structuredClone(DEFAULT_DATA);
  if (!raw) return base;
  const merged = { ...base, ...raw };
  if (!Array.isArray(merged.noteColumns) || !merged.noteColumns.length) {
    merged.noteColumns = structuredClone(DEFAULT_DATA.noteColumns);
    if (raw.globalNotes) {
      merged.noteColumns[0].cards.push({ id: "legacy", text: raw.globalNotes });
    }
  }
  return merged;
}

function setData(d) {
  localStorage.setItem("mc_data", JSON.stringify(d));
}

function getCfg() {
  return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem("mc_cfg") || "{}") };
}

function setCfg(c) {
  localStorage.setItem("mc_cfg", JSON.stringify(c));
}

function genId() {
  return "PLG-" + Math.random().toString(36).substring(2, 8).toUpperCase();
}

function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.style.cssText = "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#2563eb;color:#fff;padding:8px 14px;border-radius:10px;font-size:12px;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.35)";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(window._t);
  window._t = setTimeout(() => { el.style.display = "none"; }, 2200);
}

function mcModal(message, title = "Thông báo") {
  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "mc-backdrop open";
    backdrop.innerHTML = `
      <div class="mc-modal" role="dialog" aria-modal="true">
        <div class="mc-modal-head"><h3></h3></div>
        <p class="mc-modal-body"></p>
        <div class="mc-modal-actions">
          <button class="btn primary" type="button" id="mcOk">OK</button>
        </div>
      </div>`;
    backdrop.querySelector("h3").textContent = title;
    backdrop.querySelector(".mc-modal-body").textContent = String(message ?? "");
    const close = () => {
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
      resolve();
    };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
    backdrop.querySelector("#mcOk").onclick = close;
    document.body.appendChild(backdrop);
  });
}

function mcPrompt(label, defaultValue = "", title = "Nhập thông tin") {
  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.className = "mc-backdrop open";
    backdrop.innerHTML = `
      <div class="mc-modal" role="dialog" aria-modal="true">
        <div class="mc-modal-head"><h3></h3></div>
        <p class="mc-modal-body"></p>
        <input type="text" />
        <div class="mc-modal-actions">
          <button class="btn" type="button" id="mcCancel">Hủy</button>
          <button class="btn primary" type="button" id="mcConfirm">Xác nhận</button>
        </div>
      </div>`;
    backdrop.querySelector("h3").textContent = title;
    backdrop.querySelector(".mc-modal-body").textContent = label;
    const input = backdrop.querySelector("input");
    input.value = defaultValue;
    const finish = (val) => {
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
      resolve(val);
    };
    const onKey = (e) => {
      if (e.key === "Escape") finish(null);
      if (e.key === "Enter") finish(input.value);
    };
    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) finish(null); });
    backdrop.querySelector("#mcCancel").onclick = () => finish(null);
    backdrop.querySelector("#mcConfirm").onclick = () => finish(input.value);
    document.body.appendChild(backdrop);
    input.focus();
  });
}

function detectCategory({ fileName = "", mimeType = "", category = "" }) {
  const manual = (category || "").trim().replace(/^\/+|\/+$/g, "").replace(/\.\./g, "");
  if (manual) return manual;
  if ((mimeType || "").toLowerCase() === "application/vnd.android.package-archive") return "app";
  const ext = fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";
  for (const [folder, set] of Object.entries(EXT_GROUPS)) {
    if (set.has(ext)) return folder;
  }
  const mime = (mimeType || "").toLowerCase();
  for (const [prefix, folder] of MIME_PREFIX_MAP) {
    if (mime === prefix || (prefix.endsWith("/") && mime.startsWith(prefix))) return folder;
  }
  return "other";
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = reject;
    r.readAsDataURL(file);
  });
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
  const path = (cfg.ghPath || "mc-data.json").replace(/^\/+/, "");
  const branch = encodeURIComponent(cfg.ghBranch || "main");
  const r = await fetch(`https://api.github.com/repos/${cfg.ghOwner}/${cfg.ghRepo}/contents/${path}?ref=${branch}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" }
  });
  if (!r.ok) throw new Error("GitHub HTTP " + r.status);
  const j = await r.json();
  const d = JSON.parse(decodeUtf8Base64(j.content));
  setData(d);
  return d;
}

async function ghPush() {
  const cfg = getCfg();
  const token = cfg.ghToken || await fetchGitHubTokenFromFirebase();
  const path = (cfg.ghPath || "mc-data.json").replace(/^\/+/, "");
  const branch = cfg.ghBranch || "main";
  const url = `https://api.github.com/repos/${cfg.ghOwner}/${cfg.ghRepo}/contents/${path}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" };
  let sha;
  const g = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers });
  if (g.ok) sha = (await g.json()).sha;
  const body = {
    message: "Sync Minecraft Server",
    branch,
    content: encodeUtf8Base64(JSON.stringify(getData(), null, 2)),
    ...(sha ? { sha } : {})
  };
  const r = await fetch(url, { method: "PUT", headers, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("GitHub HTTP " + r.status);
  return r.json();
}

async function uploadToGitHubFileFolder({ file, category = "", token: customToken = "", message = "" }) {
  const cfg = getCfg();
  const token = customToken || cfg.ghToken || await fetchGitHubTokenFromFirebase();
  const folder = detectCategory({ fileName: file.name, mimeType: file.type, category });
  const safeName = file.name.replace(/^\/+/, "").replace(/\.\./g, "");
  const repoPath = `file/${folder}/${safeName}`;
  const encodedPath = repoPath.split("/").map(encodeURIComponent).join("/");
  const url = `https://api.github.com/repos/${cfg.ghOwner}/${cfg.ghRepo}/contents/${encodedPath}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" };
  let sha;
  const g = await fetch(`${url}?ref=${encodeURIComponent(cfg.ghBranch || "main")}`, { headers });
  if (g.ok) sha = (await g.json()).sha;
  const content = await fileToBase64(file);
  const r = await fetch(url, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message: message || `upload(${folder}): ${safeName}`,
      branch: cfg.ghBranch || "main",
      content,
      ...(sha ? { sha } : {})
    })
  });
  if (!r.ok) throw new Error("GitHub HTTP " + r.status);
  return r.json();
}
