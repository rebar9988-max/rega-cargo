# Provider applications — Price Finder (ready-to-send drafts)

Status: **drafts only, 2026-12-18. Nothing has been submitted and no account
has been created.** The owner fills every `[...]` placeholder, checks the
facts, and submits personally. Never put filled-in VAT/bank data, passwords,
API keys or tokens in this repo or in Google Docs; credentials belong in
Worker secrets only.

Purpose: R&L Price Finder shows verified merchant offers (merchant, price,
currency, variant, checked-at time, official product link) inside the
existing Marketplace, with a "Bring For Me" handoff. An affiliate/publisher
licence normally covers display + tracked click-through only. Whether R&L
may also **buy on the customer's behalf and deliver to Kurdistan/Iraq** must
be confirmed **in writing by each provider (and, where required, each
advertiser) before that model is used with their links/feeds**.

## 1. Exact fields the owner must fill (once, reuse for all four)

| # | Field | Placeholder |
|---|---|---|
| 1 | Legal company name + legal form | `[FIRMA / COMPANY + RECHTSFORM]` |
| 2 | Trading name / brand | `[R&L — confirm exact trading name]` |
| 3 | Commercial register (court + number), if any | `[HANDELSREGISTER / REGISTER COURT + NO., or "none"]` |
| 4 | Registered address (street, postcode, city, country) | `[ANSCHRIFT / REGISTERED ADDRESS]` |
| 5 | Owner / authorised representative (full name) | `[INHABER / GESCHÄFTSFÜHRER]` |
| 6 | Contact person, business e-mail, phone | `[NAME]`, `[E-MAIL]`, `[TELEFON]` |
| 7 | VAT ID (USt-IdNr.) | `[UST-IDNR. / VAT ID]` |
| 8 | Tax number / tax residency country (if asked) | `[STEUERNUMMER]`, `[STEUERLAND]` |
| 9 | Bank: account holder, IBAN, BIC, bank name, currency | `[KONTOINHABER]`, `[IBAN]`, `[BIC]`, `[BANK]`, `[EUR]` |
| 10 | Website (promotional space) | `[WEBSITE — confirm, e.g. https://www.rlgo.net]` |
| 11 | Impressum URL + privacy-policy URL | `[IMPRESSUM-URL]`, `[DATENSCHUTZ-URL]` |
| 12 | Traffic: monthly visitors + page views (real figures only) | `[BESUCHER/MONAT]`, `[SEITENAUFRUFE/MONAT]` |
| 13 | Audience: countries, languages, main categories | `[LÄNDER]`, `[SPRACHEN]`, `[KATEGORIEN]` |
| 14 | Promotion types (website/app, search, content, social) | `[WERBEFORMEN / PROMOTION TYPES + channel URLs]` |
| 15 | Expected volume: clicks/orders per month (honest estimate) | `[KLICKS/MONAT]`, `[BESTELLUNGEN/MONAT]` |
| 16 | Buy-on-behalf details: who is buyer of record, delivery address used, returns/warranty/customs handling | `[KÄUFER]`, `[LIEFERANSCHRIFT DE/EU]`, `[RETURE/GARANTIE/ZOLL]` |
| 17 | Existing account with this provider? (yes/no + ID) | `[JA/NEIN + ID]` |
| 18 | Payment method for any sign-up deposit (Awin) | `[ZAHLUNGSMETHODE]` |

Do not invent traffic, company, VAT or bank data. If a figure is unknown,
write "not yet measured / noch nicht gemessen" instead of guessing.

## 2. The written-permission question (include verbatim in every application)

### Deutsch

> **Wichtige Frage vorab — bitte schriftlich bestätigen:** Unser Modell hat
> zwei Teile. (A) Wir zeigen Händlerangebote (Preis, Händler, Variante,
> Prüfzeitpunkt) und verlinken per Tracking-Link zum Händler; der Kunde
> kauft selbst. (B) Zusätzlich bietet R&L einen „Bring For Me"-Service an:
> Auf ausdrücklichen Kundenauftrag würden **wir** das Produkt beim Händler
> kaufen (Käufer: `[KÄUFER]`), an unsere Adresse in `[DE/EU]` liefern lassen
> und anschließend an den Kunden in Kurdistan/Irak weiterliefern; Retoure,
> Garantie und Zoll übernimmt `[RETURE/GARANTIE/ZOLL]`.
> Ist Teil (B) unter Ihren Publisher-/Affiliate-Bedingungen und den
> Bedingungen der jeweiligen Advertiser erlaubt — einschließlich
> Provisionsanspruch, Tracking, Nutzung von Produktdaten/Bildern/Preisen
> per API/Feed und Weiterlieferung nach Kurdistan/Irak? Falls nein oder nur
> eingeschränkt: Was genau ist erlaubt, und welche schriftliche Zustimmung
> (von Ihnen und/oder jedem Advertiser) brauchen wir? Ohne Ihre schriftliche
> Bestätigung nutzen wir nur Teil (A).

### English

> **Important question first — please confirm in writing:** Our model has
> two parts. (A) We display merchant offers (price, merchant, variant,
> checked-at time) and link to the merchant via a tracking link; the
> customer buys themselves. (B) In addition, R&L offers a "Bring For Me"
> service: on the customer's explicit instruction, **we** would buy the
> product from the merchant (buyer of record: `[BUYER]`), have it delivered
> to our address in `[DE/EU]`, and then deliver it onward to the customer in
> Kurdistan/Iraq; returns, warranty and customs are handled by
> `[RETURNS/WARRANTY/CUSTOMS]`.
> Is part (B) permitted under your publisher/affiliate terms and the
> respective advertisers' terms — including commission entitlement,
> tracking, use of product data/images/prices via API/feed, and onward
> delivery to Kurdistan/Iraq? If not, or only with restrictions: what
> exactly is permitted, and what written consent (from you and/or each
> advertiser) do we need? Without your written confirmation we will use
> part (A) only.

## 3. Affiliate disclosure note (show next to offers/links, before go-live)

- Deutsch: „Werbung / Anzeige: Einige Links sind Affiliate-Links. Wenn Sie
  darüber kaufen, erhalten wir ggf. eine Provision — für Sie entstehen keine
  Mehrkosten. Preis, Versand und Verfügbarkeit gelten beim Händler zum
  Zeitpunkt des Kaufs; der angezeigte Preis wurde am `[DATUM/UHRZEIT]`
  geprüft."
- English: "Advertising: Some links are affiliate links. If you buy through
  them we may earn a commission at no extra cost to you. Price, shipping and
  availability are those of the merchant at the time of purchase; the price
  shown was checked at `[DATE/TIME]`."
- Keep the disclosure visible at the offer/link (not only in a footer/FAQ),
  in the same language as the page, and follow each provider's and
  advertiser's labelling rules where they are stricter. This note is a
  starting point, not legal advice.

## 4. Kelkoo Group (Publisher — Links / Search / Feeds API)

- Apply: https://www.kelkoogroup.com/en/for-publishers/ ("Sign up")
- Publisher docs: https://docs.kelkoogroup.com/for-publishers
- Steps: 1) Owner opens the publisher page and signs up with the fields in
  §1. 2) Paste the §2 question into the application/contact message (draft
  below). 3) After approval: Publisher Center, merchant directory + traffic
  restrictions per merchant, API token into Worker secrets, invoicing details
  for payout (Kelkoo publishers invoice Kelkoo Group — confirm process).
  4) Use only merchants/campaigns open to the account; respect
  `forbiddenTrafficTypes` per merchant.

### Draft (Deutsch)

Betreff: Publisher-Bewerbung R&L — Shopping API (Links/Search/Feeds) +
schriftliche Klärung Kauf-im-Auftrag

Guten Tag, wir bewerben uns als Publisher. Firma: `[FIRMA + RECHTSFORM]`,
Anschrift: `[ANSCHRIFT]`, USt-IdNr.: `[UST-IDNR.]`, Ansprechpartner:
`[NAME, E-MAIL, TELEFON]`. Website/Werbefläche: `[WEBSITE]`
(Impressum `[URL]`, Datenschutz `[URL]`). Traffic: `[BESUCHER/MONAT]`
Besucher, `[SEITENAUFRUFE/MONAT]` Seitenaufrufe; Zielgruppe `[LÄNDER/
SPRACHEN]`, Kategorien `[KATEGORIEN]`. Wir möchten Händlerangebote per
Kelkoo Shopping API (Links/Search/Feeds) in unserem Price Finder anzeigen
und per Tracking-Link zum Händler verlinken. Bankverbindung für Auszahlungen:
`[KONTOINHABER, IBAN, BIC]`.
[§2-Frage hier einfügen]
Bitte senden Sie uns die Publisher-Bedingungen, Konditionen (CPC/Provision),
Auszahlungs-/Rechnungsprozess und die nächsten Schritte. Mit freundlichen
Grüßen, `[NAME]`, `[FIRMA]`

### Draft (English)

Subject: Publisher application R&L — Shopping API (Links/Search/Feeds) +
written clarification on buy-on-behalf

Hello, we are applying as a publisher. Company: `[COMPANY + LEGAL FORM]`,
address: `[ADDRESS]`, VAT ID: `[VAT ID]`, contact: `[NAME, EMAIL, PHONE]`.
Website/promotional space: `[WEBSITE]` (legal notice `[URL]`, privacy
`[URL]`). Traffic: `[VISITORS/MONTH]` visitors, `[PAGE VIEWS/MONTH]` page
views; audience `[COUNTRIES/LANGUAGES]`, categories `[CATEGORIES]`. We want
to display merchant offers via the Kelkoo Shopping API (Links/Search/Feeds)
in our Price Finder and link to merchants via tracking links. Bank details
for payouts: `[ACCOUNT HOLDER, IBAN, BIC]`.
[Insert §2 question here]
Please send us the publisher terms, conditions (CPC/commission), the
payout/invoicing process and the next steps. Kind regards, `[NAME]`,
`[COMPANY]`

## 5. Awin (Publisher network — advertiser-by-advertiser approval)

- Apply: https://ui.awin.com/publishersignup/de/awin/
- How to join: https://success.awin.com/s/article/How-do-I-join-Awin-as-a-Publisher
- Steps: 1) Owner completes the sign-up wizard: primary region = where the
  audience/sales are (not tax residence), promotional type, promotional-space
  URL + description + sectors (§1 fields). 2) Accept terms; pay the small
  refundable sign-up deposit shown in the form with `[ZAHLUNGSMETHODE]`.
  3) Compliance review; after approval complete tax + payment details
  (company/VAT/address, bank IBAN/BIC). 4) Apply to each advertiser programme
  separately (Advertisers → Join Programmes) and put the §2 question to Awin
  **and** to each advertiser whose offers would be used for part (B);
  network approval alone is not advertiser permission. Questions on approval:
  approvals@awin.com (per Awin FAQ).

### Draft (Deutsch — for the application description / message to Awin)

Publisher-Beschreibung: `[FIRMA + RECHTSFORM]`, `[ANSCHRIFT]`, USt-IdNr.
`[UST-IDNR.]`, Kontakt `[NAME, E-MAIL, TELEFON]`. Werbefläche `[WEBSITE]`:
Price Finder mit geprüften Händlerangeboten (Händler, Preis, Variante,
Prüfzeitpunkt, offizieller Produktlink) für Kunden in `[LÄNDER/SPRACHEN]`;
Traffic `[BESUCHER/MONAT]` Besucher / `[SEITENAUFRUFE/MONAT]` Seitenaufrufe,
Kategorien `[KATEGORIEN]`, Werbeformen `[WERBEFORMEN]`. Bank: `[KONTOINHABER,
IBAN, BIC]`.
[§2-Frage hier einfügen]

### Draft (English)

Publisher description: `[COMPANY + LEGAL FORM]`, `[ADDRESS]`, VAT ID
`[VAT ID]`, contact `[NAME, EMAIL, PHONE]`. Promotional space `[WEBSITE]`:
a Price Finder with verified merchant offers (merchant, price, variant,
checked-at time, official product link) for customers in
`[COUNTRIES/LANGUAGES]`; traffic `[VISITORS/MONTH]` visitors /
`[PAGE VIEWS/MONTH]` page views, categories `[CATEGORIES]`, promotion types
`[PROMOTION TYPES]`. Bank: `[ACCOUNT HOLDER, IBAN, BIC]`.
[Insert §2 question here]

## 6. ADCELL (Publisher network — programme-by-programme)

- Apply: https://www.adcell.de/ → Publisher → Anmelden/Registrieren
  (free registration; verify the exact form path on the site when applying)
- Contact: service@adcell.de
- Steps: 1) Owner registers as Publisher with name, country, e-mail and
  website (§1 fields); read AGB/privacy before submitting. 2) Complete the
  profile incl. address and bank details for payout; use the remarks/
  description field (or e-mail service@adcell.de) for the draft below with
  the §2 question. 3) Apply to individual partner programmes; use product
  data/CSV feeds and tracking links only for approved programmes, and get
  part-(B) consent per programme/advertiser where ADCELL requires it.

### Draft (Deutsch)

Betreff: Publisher-Anmeldung R&L — Produktdaten/Feeds + schriftliche
Klärung Kauf-im-Auftrag

Guten Tag, wir melden uns als Publisher an. Firma: `[FIRMA + RECHTSFORM]`,
Anschrift: `[ANSCHRIFT]`, USt-IdNr.: `[UST-IDNR.]`, Kontakt `[NAME, E-MAIL,
TELEFON]`. Website: `[WEBSITE]` (Impressum `[URL]`, Datenschutz `[URL]`),
Traffic `[BESUCHER/MONAT]` Besucher / `[SEITENAUFRUFE/MONAT]` Seitenaufrufe,
Zielgruppe `[LÄNDER/SPRACHEN]`, Kategorien `[KATEGORIEN]`. Wir möchten
Angebote genehmigter Partnerprogramme (Produktdaten/CSV-Feeds, Tracking-
Links) in unserem Price Finder anzeigen. Bank: `[KONTOINHABER, IBAN, BIC]`.
[§2-Frage hier einfügen]
Bitte bestätigen Sie die nächsten Schritte und die Auszahlungsbedingungen.
Mit freundlichen Grüßen, `[NAME]`, `[FIRMA]`

### Draft (English)

Subject: Publisher registration R&L — product data/feeds + written
clarification on buy-on-behalf

Hello, we are registering as a publisher. Company: `[COMPANY + LEGAL FORM]`,
address: `[ADDRESS]`, VAT ID: `[VAT ID]`, contact `[NAME, EMAIL, PHONE]`.
Website: `[WEBSITE]` (legal notice `[URL]`, privacy `[URL]`), traffic
`[VISITORS/MONTH]` visitors / `[PAGE VIEWS/MONTH]` page views, audience
`[COUNTRIES/LANGUAGES]`, categories `[CATEGORIES]`. We want to display
offers from approved partner programmes (product data/CSV feeds, tracking
links) in our Price Finder. Bank: `[ACCOUNT HOLDER, IBAN, BIC]`.
[Insert §2 question here]
Please confirm the next steps and payout conditions. Kind regards,
`[NAME]`, `[COMPANY]`

## 7. idealo Partner (Publisher + Partner MCP — clarify which route)

- Publisher route: https://solutions.idealo.com/publishers — contact
  publisher@idealo.de
- Partner MCP: mcp@idealo.de (per project research 2026-12-18; Trial is
  prototyping only — ask for the commercial terms before any production use)
- Note: idealo "Technology Partner" and "partner shop" are different
  programmes (for shops/ERP providers listing offers); R&L needs the
  **publisher** route and/or commercial MCP/API terms. Registration for the
  idealo Partner Marketing Platform requires a bank account with IBAN/BIC.
- Steps: 1) Owner e-mails publisher@idealo.de (and mcp@idealo.de for the MCP
  route) with the draft below. 2) Ask explicitly: publisher registration
  form/link, commercial MCP/API pricing and limits, price/image display and
  caching rules, territory/languages, and the §2 permission. 3) Until a
  commercial agreement exists, keep the current behaviour: idealo search
  link only, prices stay on idealo.

### Draft (Deutsch)

Betreff: Publisher-/Partner-Anfrage R&L — Price Finder, kommerzielle
Nutzung + schriftliche Klärung Kauf-im-Auftrag

Guten Tag, wir interessieren uns für eine Publisher-Partnerschaft (und
ggf. kommerzielle Partner-MCP/API-Nutzung). Firma: `[FIRMA + RECHTSFORM]`,
Anschrift: `[ANSCHRIFT]`, USt-IdNr.: `[UST-IDNR.]`, Kontakt `[NAME, E-MAIL,
TELEFON]`. Website/Werbefläche: `[WEBSITE]`, Traffic `[BESUCHER/MONAT]`
Besucher / `[SEITENAUFRUFE/MONAT]` Seitenaufrufe, Zielgruppe
`[LÄNDER/SPRACHEN]`, Kategorien `[KATEGORIEN]`. Bank: `[KONTOINHABER, IBAN,
BIC]`. Geplant ist die Anzeige geprüfter Angebote mit Händler, Preis,
Variante und Prüfzeitpunkt plus Tracking-Link.
[§2-Frage hier einfügen]
Bitte senden Sie uns Registrierungsformular/-link, kommerzielle Konditionen
(Preise, Limits, Anzeige/Caching von Preisen und Bildern, Gebiet/Sprachen)
und die nächsten Schritte. Mit freundlichen Grüßen, `[NAME]`, `[FIRMA]`

### Draft (English)

Subject: Publisher/partner enquiry R&L — Price Finder, commercial use +
written clarification on buy-on-behalf

Hello, we are interested in a publisher partnership (and, if applicable,
commercial Partner MCP/API use). Company: `[COMPANY + LEGAL FORM]`, address:
`[ADDRESS]`, VAT ID: `[VAT ID]`, contact `[NAME, EMAIL, PHONE]`.
Website/promotional space: `[WEBSITE]`, traffic `[VISITORS/MONTH]` visitors
/ `[PAGE VIEWS/MONTH]` page views, audience `[COUNTRIES/LANGUAGES]`,
categories `[CATEGORIES]`. Bank: `[ACCOUNT HOLDER, IBAN, BIC]`. We plan to
display verified offers with merchant, price, variant and checked-at time
plus a tracking link.
[Insert §2 question here]
Please send us the registration form/link, commercial conditions (pricing,
limits, display/caching of prices and images, territory/languages) and the
next steps. Kind regards, `[NAME]`, `[COMPANY]`

## 8. After approval (all providers)

1. Save the written part-(B) answer per provider/advertiser; if it is "no"
   or unclear, that provider is click-through only (part A).
2. Credentials/API keys go into Worker secrets only — never repo, Docs or
   chat. Record only provider, account ID, approved programmes and date here.
3. Show the §3 disclosure at every offer/link; display merchant, price,
   currency, variant and checked-at time; link to the official product page.
4. Respect per-advertiser terms: traffic types, territory, prohibited
   categories/products, price/image caching and refresh intervals.
