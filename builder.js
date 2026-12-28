const preview = document.querySelector("#app-preview");
const brandUrlInput = document.querySelector("#brand-url");
const codeInput = document.querySelector("#code-input");
const languageSelect = document.querySelector("#language-select");
const ideaInput = document.querySelector("#idea-input");
const projectType = document.querySelector("#project-type");
const referenceUrlInput = document.querySelector("#reference-url");
const linkReadStatus = document.querySelector("#link-read-status");
const referenceExcerpt = document.querySelector("#reference-excerpt");
const publishStatus = document.querySelector("#publish-status");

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
    .zt-powered-link { right: 12px; bottom: 12px; padding: 7px 9px; opacity: .8; font-size: 9px; }
    .zt-brand-link:hover, .zt-powered-link:hover { background: #303136; opacity: 1; }
  `;
  parsed.head.append(style);

  const cornerLink = parsed.createElement("a");
  cornerLink.className = "zt-brand-link";
  cornerLink.href = destination.href;
  cornerLink.setAttribute("aria-label", "Visit ⓩTECHNOLOGIES");
  cornerLink.textContent = "ⓩTECHNOLOGIES";
  parsed.body.append(cornerLink);

  const creditLink = parsed.createElement("a");
  creditLink.className = "zt-powered-link";
  creditLink.href = destination.href;
  creditLink.textContent = "Powered by ⓩTECHNOLOGIES";
  parsed.body.append(creditLink);

  return `<!doctype html>\n${parsed.documentElement.outerHTML}`;
}

function defaultHtml() {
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

function starterForLanguage(language) {
  if (language === "css") {
    return `body {
  background: #f4f3ef;
  color: #25281f;
  font-family: system-ui, sans-serif;
}

.card {
  max-width: 420px;
  margin: 12vh auto;
  padding: 32px;
  border-radius: 14px;
  background: white;
}`;
  }
  if (language === "javascript") {
    return `const button = document.querySelector("#demo-button");
button.addEventListener("click", () => {
  button.textContent = "Nice, it works!";
});`;
  }
  if (language === "python") {
    return `# Python is available as a downloadable .py file.
def greet(name):
    return f"Hello, {name}!"

print(greet("world"))`;
  }
  return defaultHtml();
}

function codeAsHtml(code, language) {
  if (language === "html") return code;

  if (language === "css") {
    const safeCss = code.replace(/<\/style/gi, "<\\/style");
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>CSS preview</title>
<style>
${safeCss}
main { max-width: 420px; margin: 12vh auto; padding: 32px; border-radius: 14px; background: white; }
</style></head>
<body><main class="card"><h1>Your CSS preview</h1><p>Edit the CSS to style this page.</p></main></body></html>`;
  }

  if (language === "javascript") {
    const safeScript = code.replace(/<\/script/gi, "<\\/script");
    return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>JavaScript preview</title>
<style>body{min-height:100vh;margin:0;display:grid;place-items:center;background:#f4f3ef;color:#25281f;font:16px system-ui,sans-serif}main{padding:30px;border-radius:14px;background:white}button{padding:10px 14px;border:0;border-radius:5px;background:#25281f;color:white;cursor:pointer}</style>
</head><body><main><h1>JavaScript preview</h1><p>Change this sample in the editor.</p><button id="demo-button">Try the button</button></main><script>
${safeScript}
</script></body></html>`;
  }

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Python file</title></head><body><main><h1>Python runs outside this browser editor</h1><p>Download your .py file and run it with Python on your device.</p></main></body></html>`;
}

function createIdeaProject(idea, type, reference) {
  const trimmedIdea = idea.trim();
  const title = escapeHtml(trimmedIdea.length > 72 ? `${trimmedIdea.slice(0, 72)}…` : trimmedIdea);
  const isWebsite = type === "website";
  const pageTitle = isWebsite ? "Your website starter" : "Your app starter";
  const heading = isWebsite ? "A website starts here" : "Your app starts here";
  const mainStyles = isWebsite
    ? "width:min(760px,calc(100% - 32px));padding:clamp(24px,6vw,64px)"
    : "width:min(390px,calc(100% - 32px));padding:30px";
  const context = reference
    ? `<section class="reference"><div class="eyebrow">REFERENCE NOTES</div><p>${escapeHtml(reference)}</p></section>`
    : "";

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
    .reference { margin-top:20px;padding-top:16px;border-top:1px solid #e6e5df; }
    .credit { margin-top:25px;color:#92958d;font-size:10px; }
  </style>
</head>
<body>
  <main>
    <div class="eyebrow">${isWebsite ? "Website starter" : "App starter"}</div>
    <h1>${heading}</h1>
    <p><strong>${title}</strong></p>
    <p>This is a local starter preview. Open ⓩcode to customize the HTML and make the idea your own.</p>
    ${context}
    <button onclick="this.textContent = 'Your idea is in motion!'">Get started</button>
    <div class="credit">Made with ⓩTECHNOLOGIES</div>
  </main>
</body>
</html>`;
}

function downloadFile(filename, contents, type) {
  const file = new Blob([contents], { type });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function showPublishedStatus(message) {
  if (publishStatus) publishStatus.textContent = message;
}

function renderCode() {
  if (!preview || !codeInput || !languageSelect) return null;
  const language = languageSelect.value;
  if (language === "python") {
    preview.srcdoc = withBranding(codeAsHtml("", language)) ?? preview.srcdoc;
    return null;
  }
  const html = withBranding(codeAsHtml(codeInput.value, language));
  if (html !== null) preview.srcdoc = html;
  return html;
}

if (preview && codeInput && languageSelect) {
  const buffers = {
    html: starterForLanguage("html"),
    css: starterForLanguage("css"),
    javascript: starterForLanguage("javascript"),
    python: starterForLanguage("python")
  };
  const label = document.querySelector("#code-label");
  const runButton = document.querySelector("#run-button");
  const exportButton = document.querySelector("#export-button");

  function activateLanguage() {
    const language = languageSelect.value;
    codeInput.value = buffers[language];
    codeInput.setAttribute("aria-label", `${language} code editor`);
    label.textContent = `Edit your ${language === "javascript" ? "JavaScript" : language.toUpperCase()} code`;
    runButton.disabled = language === "python";
    runButton.textContent = language === "python" ? "Python needs a local runtime" : "Run preview ▶";
    exportButton.textContent = language === "python" ? "↓ Download .py" : "↓ Export HTML";
    if (language === "python") {
      preview.srcdoc = withBranding(codeAsHtml("", language)) ?? preview.srcdoc;
    } else {
      renderCode();
    }
    showPublishedStatus("");
  }

  codeInput.addEventListener("input", () => {
    buffers[languageSelect.value] = codeInput.value;
  });
  languageSelect.addEventListener("change", activateLanguage);
  runButton.addEventListener("click", () => renderCode());

  exportButton.addEventListener("click", () => {
    const language = languageSelect.value;
    if (language === "python") {
      downloadFile("zt-project.py", codeInput.value, "text/x-python;charset=utf-8");
      showPublishedStatus("Downloaded the Python source. Run it with Python on your device.");
      return;
    }
    const html = renderCode();
    if (html !== null) downloadFile("zt-project.html", html, "text/html;charset=utf-8");
  });

  document.querySelector("#publish-button").addEventListener("click", () => {
    const language = languageSelect.value;
    if (language === "python") {
      downloadFile("zt-project.py", codeInput.value, "text/x-python;charset=utf-8");
      showPublishedStatus("Downloaded your .py source. To publish a browser game, build a web version first.");
      return;
    }
    const html = renderCode();
    if (html !== null) {
      downloadFile("zt-project.html", html, "text/html;charset=utf-8");
      showPublishedStatus("Your ready-to-host HTML was downloaded. Upload it to a static host to get a public link; this free site cannot upload on your behalf.");
    }
  });

  renderCode();
}

async function readLimitedResponse(response, maxBytes) {
  if (!response.body) return (await response.text()).slice(0, maxBytes);
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  let readerCancelled = false;
  while (total < maxBytes) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = value.subarray(0, maxBytes - total);
    chunks.push(chunk);
    total += chunk.byteLength;
    if (chunk.byteLength < value.byteLength) {
      await reader.cancel();
      readerCancelled = true;
      break;
    }
  }
  if (total >= maxBytes && !readerCancelled) await reader.cancel();
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

function isPublicWebUrl(url) {
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!["https:", "http:"].includes(url.protocol)) return false;
  const reservedSuffixes = [".local", ".localhost", ".internal", ".test", ".invalid", ".example", ".onion"];
  if (!hostname.includes(".") || reservedSuffixes.some((suffix) => hostname.endsWith(suffix))) return false;
  if (hostname.includes(":") || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname)) return false;
  return !url.username && !url.password;
}

if (referenceUrlInput && linkReadStatus && referenceExcerpt) {
  let referenceText = "";
  const readLinkButton = document.querySelector("#read-link-button");

  readLinkButton.addEventListener("click", async () => {
    let url;
    try {
      url = new URL(referenceUrlInput.value.trim());
    } catch {
      referenceUrlInput.setCustomValidity("Enter a full public web address, such as https://example.com.");
      referenceUrlInput.reportValidity();
      return;
    }
    if (!isPublicWebUrl(url)) {
      referenceUrlInput.setCustomValidity("Use a public http or https website address.");
      referenceUrlInput.reportValidity();
      return;
    }

    referenceUrlInput.setCustomValidity("");
    readLinkButton.disabled = true;
    linkReadStatus.textContent = "Reading this page in your browser…";
    referenceExcerpt.hidden = true;
    referenceText = "";
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(url.href, {
        method: "GET",
        mode: "cors",
        credentials: "omit",
        redirect: "follow",
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`The page returned HTTP ${response.status}.`);
      const contentLength = Number(response.headers.get("content-length"));
      if (Number.isFinite(contentLength) && contentLength > 524288) {
        throw new Error("The page is larger than this browser demo can read.");
      }

      const source = await readLimitedResponse(response, 524288);
      const page = new DOMParser().parseFromString(source, "text/html");
      const pageTitle = page.title.trim();
      page.querySelectorAll("script,style,noscript,svg,iframe,canvas,nav,footer,header,form").forEach((node) => node.remove());
      const pageText = page.body.textContent.replace(/\s+/g, " ").trim().slice(0, 3000);
      if (!pageText) throw new Error("No readable page text was found.");

      referenceText = [pageTitle, pageText].filter(Boolean).join(" — ");
      referenceExcerpt.textContent = referenceText;
      referenceExcerpt.hidden = false;
      linkReadStatus.textContent = `Read a text excerpt from ${url.hostname}. It stays in this browser.`;
    } catch (error) {
      const message = error.name === "AbortError"
        ? "Reading timed out. Try a smaller, publicly accessible page."
        : error instanceof TypeError
          ? "This site blocks browser reading (CORS). Paste the relevant text into your description instead."
          : error.message;
      linkReadStatus.textContent = message;
    } finally {
      window.clearTimeout(timeout);
      readLinkButton.disabled = false;
    }
  });

  referenceUrlInput.addEventListener("input", () => {
    referenceUrlInput.setCustomValidity("");
    referenceText = "";
    referenceExcerpt.hidden = true;
    linkReadStatus.textContent = "Only pages that allow browser access can be read. Page text stays in this browser.";
  });

  const query = new URLSearchParams(window.location.search);
  if (query.get("type") === "app" || query.get("type") === "website") projectType.value = query.get("type");
  const startingIdea = query.get("idea");
  if (startingIdea) ideaInput.value = startingIdea.slice(0, 1200);

  const buildIdea = () => {
    const idea = ideaInput.value.trim();
    if (!idea) {
      ideaInput.setCustomValidity("Describe the app or website you want to make.");
      ideaInput.reportValidity();
      ideaInput.focus();
      return null;
    }
    ideaInput.setCustomValidity("");
    const html = withBranding(createIdeaProject(idea, projectType.value, referenceText));
    if (html !== null) preview.srcdoc = html;
    return html;
  };

  document.querySelector("#build-idea-button").addEventListener("click", buildIdea);
  document.querySelector("#publish-button").addEventListener("click", () => {
    const html = buildIdea();
    if (html !== null) {
      downloadFile("zt-idea-starter.html", html, "text/html;charset=utf-8");
      showPublishedStatus("Downloaded your ready-to-host HTML starter. Upload it to a static host to share a public link; this free site cannot deploy on your behalf.");
    }
  });
  document.querySelector("#export-button").addEventListener("click", () => {
    downloadFile("zt-idea-starter.html", preview.srcdoc, "text/html;charset=utf-8");
  });

  ideaInput.addEventListener("input", () => ideaInput.setCustomValidity(""));
  projectType.addEventListener("change", () => showPublishedStatus(""));
}
