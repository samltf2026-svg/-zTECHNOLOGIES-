const preview = document.querySelector("#app-preview");
const brandUrlInput = document.querySelector("#brand-url");
const codeInput = document.querySelector("#code-input");
const ideaInput = document.querySelector("#idea-input");
const projectType = document.querySelector("#project-type");

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function withBranding(html) {
  let destination;
  try {
    destination = new URL(brandUrlInput.value.trim());
  } catch {
    brandUrlInput.setCustomValidity("Enter the full public website URL, starting with https://.");
    brandUrlInput.reportValidity();
    brandUrlInput.focus();
    return null;
  }

  if (!["http:", "https:"].includes(destination.protocol)) {
    brandUrlInput.setCustomValidity("The ⓩTECHNOLOGIES link must use http or https.");
    brandUrlInput.reportValidity();
    brandUrlInput.focus();
    return null;
  }
  brandUrlInput.setCustomValidity("");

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
  cornerLink.append(parsed.createTextNode("ⓩTECHNOLOGIES"));
  parsed.body.append(cornerLink);

  const creditLink = parsed.createElement("a");
  creditLink.className = "zt-powered-link";
  creditLink.href = destination.href;
  creditLink.textContent = "Powered by ⓩTECHNOLOGIES";
  parsed.body.append(creditLink);

  return `<!doctype html>\n${parsed.documentElement.outerHTML}`;
}

function defaultProject() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My first app</title>
  <style>
    * { box-sizing: border-box; }
    body { min-height: 100vh; margin: 0; display: grid; place-items: center; background: #f4f3ef; color: #25281f; font: 16px system-ui, sans-serif; }
    main { width: min(390px, calc(100% - 32px)); padding: 30px; border: 1px solid #e6e5df; border-radius: 14px; background: white; box-shadow: 0 16px 45px #25281f12; }
    h1 { margin: 13px 0 7px; font-size: 25px; letter-spacing: -1px; }
    p { color: #70746b; font-size: 13px; line-height: 1.6; }
    button { margin-top: 10px; padding: 11px 15px; border: 0; border-radius: 6px; background: #25281f; color: #fff; font-weight: 700; cursor: pointer; }
  </style>
</head>
<body>
  <main>
    <h1>Your idea is taking shape</h1>
    <p>Edit this starter, run your preview, and export your HTML.</p>
    <button onclick="this.textContent = 'Nice, it works!'">Try the button</button>
  </main>
</body>
</html>`;
}

function ideaProject(idea, type) {
  const rawIdea = idea.trim();
  const shortenedIdea = rawIdea.length > 72 ? `${rawIdea.slice(0, 72)}…` : rawIdea;
  const title = escapeHtml(shortenedIdea);
  const isWebsite = type === "website";
  const pageTitle = isWebsite ? "Your website starter" : "Your app starter";
  const mainStyles = isWebsite
    ? "width:min(760px,calc(100% - 32px));padding:clamp(24px,6vw,64px)"
    : "width:min(390px,calc(100% - 32px));padding:30px";
  const heading = isWebsite ? "A website starts here" : "Your app starts here";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${pageTitle}</title>
  <style>
    * { box-sizing: border-box; }
    body { min-height:100vh;margin:0;display:grid;place-items:center;background:#f4f3ef;color:#25281f;font:16px system-ui,sans-serif; }
    main { ${mainStyles};border:1px solid #e6e5df;border-radius:14px;background:#fff;box-shadow:0 16px 45px #25281f12; }
    .eyebrow { color:#666b60;font-size:10px;font-weight:700;letter-spacing:.13em;text-transform:uppercase; }
    h1 { margin:14px 0 8px;font-size:clamp(25px,5vw,42px);line-height:1.12;letter-spacing:-1.5px; }
    p { color:#70746b;font-size:14px;line-height:1.7; }
    button { margin-top:12px;padding:12px 17px;border:0;border-radius:6px;background:#25281f;color:#fff;font-weight:700;cursor:pointer; }
    .credit { margin-top:25px;color:#92958d;font-size:10px; }
  </style>
</head>
<body>
  <main>
    <div class="eyebrow">${isWebsite ? "Website starter" : "App starter"}</div>
    <h1>${heading}</h1>
    <p><strong>${title}</strong></p>
    <p>This is a local starter preview. Open ⓩcode to customize the HTML and make the idea your own.</p>
    <button onclick="this.textContent = 'Your idea is in motion!'">Get started</button>
    <div class="credit">Made with ⓩTECHNOLOGIES</div>
  </main>
</body>
</html>`;
}

function updatePreview(html) {
  const branded = withBranding(html);
  if (branded !== null) preview.srcdoc = branded;
}

if (preview && codeInput) {
  codeInput.value = defaultProject();
  updatePreview(codeInput.value);
  document.querySelector("#run-button").addEventListener("click", () => {
    updatePreview(codeInput.value);
  });
}

if (preview && ideaInput && projectType) {
  document.querySelector("#build-idea-button").addEventListener("click", () => {
    const idea = ideaInput.value.trim();
    if (!idea) {
      ideaInput.setCustomValidity("Describe the app or website you want to make.");
      ideaInput.reportValidity();
      ideaInput.focus();
      return;
    }
    ideaInput.setCustomValidity("");
    updatePreview(ideaProject(idea, projectType.value));
  });
  ideaInput.addEventListener("input", () => ideaInput.setCustomValidity(""));
}

document.querySelectorAll("#brand-url").forEach((input) => {
  input.addEventListener("input", () => input.setCustomValidity(""));
});

const exportButton = document.querySelector("#export-button");
if (exportButton && preview) {
  exportButton.addEventListener("click", () => {
    const file = new Blob([preview.srcdoc], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "zt-project.html";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
