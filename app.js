const preview = document.querySelector("#app-preview");
const promptInput = document.querySelector("#prompt-input");
const codeInput = document.querySelector("#code-input");
const aiTab = document.querySelector("#ai-tab");
const codeTab = document.querySelector("#code-tab");
const aiPanel = document.querySelector("#ai-panel");
const codePanel = document.querySelector("#code-panel");
const brandUrlInput = document.querySelector("#brand-url");

const starterHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My first app</title>
  <style>
    * { box-sizing: border-box; }
    body { min-height: 100vh; margin: 0; display: grid; place-items: center; background: #f4f3ef; color: #25281f; font: 16px system-ui, sans-serif; }
    main { width: min(390px, calc(100% - 32px)); padding: 30px; border: 1px solid #e6e5df; border-radius: 14px; background: white; box-shadow: 0 16px 45px #25281f12; }
    .mark { color: #25281f; font-size: 24px; }
    h1 { margin: 13px 0 7px; font-size: 25px; letter-spacing: -1px; }
    p { color: #70746b; font-size: 13px; line-height: 1.6; }
    button { margin-top: 10px; padding: 11px 15px; border: 0; border-radius: 6px; background: #25281f; color: #ffffff; font-weight: 700; cursor: pointer; }
  </style>
</head>
<body>
  <main>
    <div class="mark">✳</div>
    <h1>Your idea is taking shape</h1>
    <p>Edit this starter in code mode, then run your preview.</p>
    <button onclick="this.textContent = 'Nice, it works! ✳'">Try the button</button>
  </main>
</body>
</html>`;
codeInput.value = starterHtml;

function setMode(mode) {
  const isAi = mode === "ai";
  aiTab.classList.toggle("is-active", isAi);
  codeTab.classList.toggle("is-active", !isAi);
  aiTab.setAttribute("aria-selected", String(isAi));
  codeTab.setAttribute("aria-selected", String(!isAi));
  aiPanel.hidden = !isAi;
  codePanel.hidden = isAi;
}

function makePromptDemo(prompt) {
  const appIdea = prompt.trim();
  const safeIdea = appIdea.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
  const label = appIdea.length > 58 ? `${safeIdea.slice(0, 58)}…` : safeIdea;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>App idea preview</title>
  <style>
    * { box-sizing: border-box; }
    body { min-height: 100vh; margin: 0; display: grid; place-items: center; background: #f4f3ef; color: #25281f; font: 16px system-ui, sans-serif; }
    main { width: min(390px, calc(100% - 32px)); padding: 30px; border: 1px solid #e6e5df; border-radius: 14px; background: white; box-shadow: 0 16px 45px #25281f12; }
    .mark { color: #25281f; font-size: 24px; }
    .label { color: #25281f; font-size: 10px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
    h1 { margin: 13px 0 7px; font-size: 25px; letter-spacing: -1px; }
    p { color: #70746b; font-size: 13px; line-height: 1.6; }
    button { margin-top: 10px; padding: 11px 15px; border: 0; border-radius: 6px; background: #25281f; color: #ffffff; font-weight: 700; cursor: pointer; }
    .note { margin-top: 17px; color: #92958d; font-size: 10px; }
  </style>
</head>
<body>
  <main>
    <div class="mark">✳</div>
    <div class="label">Your app idea</div>
    <h1>${label}</h1>
    <p>This is a starter preview for your idea. Switch to code mode to shape the details and build it out.</p>
    <button onclick="this.textContent = 'Looking good! ✳'">Try your app</button>
    <div class="note">Made in the ⓩcode local demo</div>
  </main>
</body>
</html>`;
}

function addBranding(html) {
  const destination = new URL(brandUrlInput.value.trim());
  if (!["http:", "https:"].includes(destination.protocol)) {
    throw new Error("The ⓩTECHNOLOGIES link must use http or https.");
  }
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const style = parsed.createElement("style");
  style.textContent = `
    .zt-brand-link, .zt-powered-link {
      position: fixed; z-index: 2147483647; display: inline-flex; align-items: center;
      gap: 7px; border: 1px solid #ffffff36; border-radius: 3px;
      background: #101114ef; color: #fff; font: 10px/1.2 Arial, sans-serif;
      text-decoration: none; box-shadow: 0 2px 12px #0002;
    }
    .zt-brand-link { top: 12px; right: 12px; padding: 9px 11px; font-weight: 700; }
    .zt-brand-symbol { font-size: 15px; }
    .zt-powered-link { right: 12px; bottom: 12px; padding: 7px 9px; opacity: .8; font-size: 9px; }
    .zt-brand-link:hover, .zt-powered-link:hover { background: #303136; opacity: 1; }
  `;
  parsed.head.append(style);

  const cornerLink = parsed.createElement("a");
  cornerLink.className = "zt-brand-link";
  cornerLink.href = destination.href;
  cornerLink.setAttribute("aria-label", "Visit ⓩTECHNOLOGIES");
  cornerLink.innerHTML = '<span class="zt-brand-symbol" aria-hidden="true">ⓩ</span>TECHNOLOGIES';
  parsed.body.append(cornerLink);

  const creditLink = parsed.createElement("a");
  creditLink.className = "zt-powered-link";
  creditLink.href = destination.href;
  creditLink.textContent = "Powered by ⓩTECHNOLOGIES";
  parsed.body.append(creditLink);

  return `<!doctype html>\n${parsed.documentElement.outerHTML}`;
}

function isBrandUrlValid() {
  try {
    const url = new URL(brandUrlInput.value.trim());
    if (!["http:", "https:"].includes(url.protocol)) throw new Error();
    brandUrlInput.setCustomValidity("");
    return true;
  } catch {
    brandUrlInput.setCustomValidity("Enter the full public website URL, starting with https://.");
    brandUrlInput.reportValidity();
    brandUrlInput.focus();
    return false;
  }
}

brandUrlInput.addEventListener("input", () => brandUrlInput.setCustomValidity(""));

aiTab.addEventListener("click", () => setMode("ai"));
codeTab.addEventListener("click", () => setMode("code"));

document.querySelector("#generate-button").addEventListener("click", () => {
  const prompt = promptInput.value.trim();
  if (!prompt) {
    promptInput.focus();
    promptInput.setCustomValidity("Describe your app idea first.");
    promptInput.reportValidity();
    return;
  }
  promptInput.setCustomValidity("");
  if (!isBrandUrlValid()) return;
  preview.srcdoc = addBranding(makePromptDemo(prompt));
});

promptInput.addEventListener("input", () => promptInput.setCustomValidity(""));

document.querySelector("#run-button").addEventListener("click", () => {
  if (!isBrandUrlValid()) return;
  preview.srcdoc = addBranding(codeInput.value);
});

document.querySelector("#export-button").addEventListener("click", () => {
  const source = preview.srcdoc;
  const file = new Blob([source], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "zcode-preview.html";
  link.click();
  URL.revokeObjectURL(url);
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("is-open", !isOpen);
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    mainNav.classList.remove("is-open");
  }
});
