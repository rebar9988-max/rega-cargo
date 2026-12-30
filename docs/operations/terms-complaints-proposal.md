# Proposal: complaints, returns and liability for `/terms` — NOT PUBLISHED

Status 2026-12-30: draft for the owner. Nothing here is live and nothing here is legal advice; a German lawyer must check it before it is published. `/terms` still shows "pending" for company, liability, law and the final complaint terms (`src/lib/business-approved.json` is empty).

## Unfinished today

| Page | Open text |
|---|---|
| `/terms` | contracting company, liability, governing law and court, complaint and return terms |
| `/privacy` | company name and address, exact retention period |

## Draft text (German, simple)

1. **Zwei Leistungen.** (a) R&L kauft ein Produkt für Sie, wenn Sie Ja zum ganzen Preis sagen. (b) R&L bringt Ihre eigenen Einkäufe an Ihr Ziel.
2. **Problem melden.** Schreiben Sie uns eine E-Mail mit Ihrem R&L Code, Fotos und einem kurzen Text. Schäden, die man sofort sieht, sagen Sie bitte bei der Lieferung. Andere Schäden melden Sie bitte in [7] Tagen.
3. **Antwort.** Wir antworten in [__] Arbeitstagen.
4. **Falsches, kaputtes oder fehlendes Produkt bei (a).** [Entscheidung: R&L klärt es mit dem Shop / Ersatz / Geld zurück].
5. **Widerruf bei (a).** [Entscheidung mit Anwalt: 14 Tage Widerruf, wer die Rücksendung bezahlt, Ausnahmen].
6. **Schaden beim Transport bei (b).** [Entscheidung: gesetzliche Haftung oder extra Versicherung].

## Decisions the owner must make

1. Who is the contracting company (name, legal form, address, representative)?
2. For purchases: does R&L sell the item itself, or buy as an agent for the customer? This decides warranty and withdrawal.
3. Reply time for complaints (working days).
4. Wrong, damaged or missing item: replacement, refund, or claim against the store? Who pays the return freight from Kurdistan/Iraq?
5. May a customer cancel after approving the quote but before the purchase? Any fee?
6. Refund method and time.
7. Is transport insurance offered? If yes: insurer, limit, price.
8. How long are requests kept (tax records are separate)?
9. Governing law and court for customers in Germany/EU and in Iraq/Kurdistan.

## Law to check with the lawyer (Germany)

- Withdrawal in distance selling: §§ 312g, 355, 356, 357 BGB; information duties: § 312d BGB with Art. 246a EGBGB; withdrawal button: § 356a BGB.
- Defects of a bought item: §§ 434, 437, 438, 439, 476 BGB.
- Freight: § 425 HGB (liability), § 431 HGB (limit 8.33 SDR per kg), § 438 HGB (visible damage at delivery, hidden damage within 7 days). International road: CMR Art. 17, 23, 30. International air: Montreal Convention Art. 18, 22, 31.
- Terms with consumers: §§ 305–309 BGB. Legal notice: § 5 DDG. Consumer arbitration notice: § 36 VSBG.

Publish by filling every field of `src/lib/business-approved.json` with verified content in all seven languages; the pages then replace the pending text automatically.
