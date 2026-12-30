# Contact details and info@rlgo.net

All public contact details live in `src/lib/contact.ts` (tested by `src/lib/contact.test.ts`: the address appears in no other source file).

## State on 2026-12-30 (public DNS, read-only)

- `rlgo.net` MX: `route1/2/3.mx.cloudflare.net`; SPF: `v=spf1 include:_spf.mx.cloudflare.net ~all`. Cloudflare Email Routing DNS is therefore already in place. No DNS record was changed.
- `no-reply@rlgo.net` keeps sending through Resend (verified domain, own records). Do not touch those records.
- Whether an `info@rlgo.net` route exists could not be read (no Cloudflare sign-in in that session). The site keeps the current address.

## Switch to info@rlgo.net (free)

1. Cloudflare dashboard → `rlgo.net` → Email → Email Routing → Routing rules → Create address: `info` → send to the owner's mailbox. Confirm the destination mail if Cloudflare asks.
2. Send a mail to `info@rlgo.net` from another account and check that it arrives.
3. Only then change `CONTACT_EMAIL` in `src/lib/contact.ts` (one line) and release. The legal notice reads the same constant.

## WhatsApp

Set `WHATSAPP_NUMBER` in `src/lib/contact.ts` to the real number (`+49…`). While it is empty or invalid, no WhatsApp button is shown anywhere.
