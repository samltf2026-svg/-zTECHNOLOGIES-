// ⓩTECHNOLOGIES Email — Cloudflare Email Worker starter (inbound forwarding)
//
// What this does: when Cloudflare Email Routing sends inbound mail for your
// domain to this Worker, the Worker forwards the raw message to an existing
// inbox you already read (FORWARD_TO). It does not store mail, send mail, or
// create accounts by itself.
//
// Before this can receive real mail you need all of:
//   1. A domain you own (a github.io address cannot receive email).
//   2. That domain on Cloudflare (free plan is enough to start).
//   3. Email Routing enabled for the domain (adds MX/TXT DNS records).
//   4. A destination inbox verified in Cloudflare, set as FORWARD_TO below.
//   5. This Worker deployed and chosen as the routing rule's action.
//
// Sending, a web inbox login, and per-user accounts need a real mailbox
// provider (for example Zoho Mail, Google Workspace or Microsoft 365) on
// the same domain, or a backend with sign-in — a static GitHub Pages site
// cannot do SMTP/IMAP by itself.
//
// Never put mailbox passwords, API keys or verification codes in this file,
// in the website, or in chat. Use Cloudflare secrets / dashboard settings.

export default {
  async email(message, env, ctx) {
    const to = env && env.FORWARD_TO;
    if (!to) {
      throw new Error('Set FORWARD_TO to the existing inbox that should receive mail for this domain.');
    }
    await message.forward(to);
  },
};
