# ⓩTECHNOLOGIES Email — making it real

Status today: the website page at `company/email/` is a **preview only**
(sample mail + drafts saved in that browser). It cannot send or receive
real email, and this folder does not change that by itself.

Real ⓩTECHNOLOGIES email needs a **domain you own** plus **mail hosting**.
A `github.io` address cannot receive email, so addresses must look like
`hello@yourdomain` / `support@yourdomain` on a domain you control.

## Steps (owner decision first)

1. **Pick and own a domain.** Choose the exact domain (for example a
   `ztechnologies…` domain that is available and affordable). Buying or
   registering a domain costs money and is the owner's decision/payment —
   do not buy one without explicit approval of the name and price.
2. **Put the domain on Cloudflare** (free plan can start this) and enable
   **Email Routing**. Cloudflare gives you MX/TXT DNS records to add;
   without those records, mail for the domain will not be received.
3. **Verify a destination inbox** you already read (for example your
   existing Gmail address) in Cloudflare Email Routing.
4. **Deploy `worker.js`** from this folder (copy
   `wrangler.toml.example` to `wrangler.toml`, set `FORWARD_TO`, run
   `npx wrangler deploy`), then set that Worker as the action for your
   routing rule / catch-all address in Cloudflare.
5. **Test with a real message** sent from a different email account to
   your new address, and confirm it arrives in the destination inbox.
6. **For your own inboxes and sending**, add a mailbox provider on the
   same domain (for example Zoho Mail, Google Workspace or Microsoft
   365), create addresses such as `hello@` / `support@`, and add the
   SPF, DKIM and DMARC DNS records that provider gives you. Only then
   can the website mailbox be pointed at a real inbox backend with
   sign-in. A static GitHub Pages site cannot do SMTP/IMAP on its own.

## Security rules

- Never paste a mailbox password, API key or verification code into the
  website, this repo, or chat. Use provider dashboards and secrets.
- Do not claim an address is live until a real test message has been
  received at it and a real message has been sent from it.
- Keep SPF/DKIM/DMARC aligned to the provider you choose; wrong records
  make mail land in spam or fail delivery.

## What is in this folder

- `worker.js` — small Cloudflare Email Worker that forwards inbound mail
  for your domain to `FORWARD_TO`.
- `wrangler.toml.example` — example deploy config with a placeholder
  address to replace.

Neither file is deployed by GitHub Pages. Deployment happens in
Cloudflare with the domain owner's account.
