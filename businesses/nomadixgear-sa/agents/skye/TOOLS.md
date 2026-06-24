# TOOLS.md — Sales Agent (Skye)

## Email Sending

```bash
# Single-email send with tracking pixel:
node businesses/nomadixgear-sa/enchantents/outreach/scripts/send-tracked.mjs --to client@email.com --subject "Subject" --body-file businesses/nomadixgear-sa/enchantents/outreach/drafts/some-draft.md --id ENC-XXX

# Batch send Touch 2:
node businesses/nomadixgear-sa/enchantents/scripts/send-touch2-batch.mjs [--dry-run] [--delay 300]

# Batch send sequence (lead template pipeline):
node businesses/nomadixgear-sa/enchantents/prospecting/scripts/send-sequence.mjs [--dry-run] [--limit 10]
```

**Sender:** jairo@enchantents.com (Jairo, first name only, no title)
**SMTP:** mail.enchantents.com:465 (SSL), creds in .env (workspace root)

**MANDATORY: Always post email drafts in Discord one by one for Jairo's approval before sending.** Never ask Jairo to read draft files. Never batch-approve. Post each email's subject + body inline in Discord, wait for explicit approval, then send.

**FABRICATION GATE (CRITICAL — added 2026-06-07):** Before posting any draft for approval, verify EVERY factual claim against these sources:
- Client names/locations → evergreen.md "Verified Social Proof" section only
- Product model names → MEMORY.md "Actual Enchantents Models" whitelist only
- Installation details/use-cases → ONLY if Jairo explicitly told you. If no source, omit the claim.
- NEVER describe how a client used the product unless you have explicit confirmation. Invoice data = what they bought, not how they installed it.
If any claim fails verification, rewrite the draft without it. Do not post for approval until clean.

---

## Zoho Bigin CRM Access

**Use Bigin MCP tools for all CRM operations.**
Token: `config/mcporter.json` (OAuth2 client credentials)

Search records, create contacts/deals, add notes, update stages via MCP.

**Post-send is MANDATORY:**
1. Add note to deal: "Email sent YYYY-MM-DD" + subject, products mentioned, ask
2. Update deal stage: "Primer contacto" → "Contestacion inicial" after first touch

---

## Zoho Books — mcporter (MCP) Approach

**MCP returned "code 57: not authorized" for contact creation, but `ZohoBooks_create_estimate` works on the `zoho-bigin-srv` server.**

**Config:** `config/mcporter.json` — 3 Zoho MCP servers available:
- `zoho-bigin-srv` (Bigin gateway): Has `ZohoBooks_create_estimate`, `ZohoBooks_list_contacts`, `ZohoBooks_get_contact`, `ZohoBooks_update_estimate`, `ZohoBooks_list_estimate_templates`, `ZohoBooks_list_invoices`, `ZohoBooks_get_invoice`, `ZohoBooks_list_items` — **this is the primary endpoint for Books operations**
- `zoho-books-estimate` (estimate gateway): Has `ZohoBooks_create_contact`, `ZohoBooks_list_contacts` but returns code 57 on contact ops — useful only for listing estimate templates
- `zoho-books-po` (purchase order gateway): PO-specific tools only

**Key Zoho Books Org ID:** `2738724`

### Common Operations via mcporter

```bash
# Find customer by searching all pages
npx mcporter@latest call 'zoho-bigin-srv.ZohoBooks_list_contacts' 'query_params={"organization_id":"2738724","per_page":"200","page":"1"}' | python3 -c "import sys,json;d=json.load(sys.stdin);[print(f\"{c['contact_id']}: {c['contact_name']}\") for c in d.get('data',{}).get('contacts',[]) if 'keyword' in c['contact_name'].lower()]"

# Create estimate (single line item)
npx mcporter@latest call 'zoho-bigin-srv.ZohoBooks_create_estimate' 'query_params={"organization_id":"2738724"}' 'body={"customer_id":"CONTACT_ID","date":"YYYY-MM-DD","reference_number":"REF","currency_id":"20936000000015005","line_items":[{"name":"Project Name","description":"Full description","quantity":1,"rate":TOTAL,"unit":"lote"}],"notes":"Notes here","terms":"Terms here","template_id":"20936000000416029"}'

# List items (for product references)
npx mcporter@latest call 'zoho-bigin-srv.ZohoBooks_list_items' 'query_params={"organization_id":"2738724","per_page":"200"}'

# Get estimate details
npx mcporter@latest call 'zoho-bigin-srv.ZohoBooks_get_estimate' 'path_variables={"estimate_id":"ID"}' 'query_params={"organization_id":"2738724"}'

# List invoices
npx mcporter@latest call 'zoho-bigin-srv.ZohoBooks_list_invoices' 'query_params={"organization_id":"2738724","per_page":"10"}'
```

### Key IDs
- MXN currency: `20936000000015005`
- USD currency: `20936000000005001`
- Template "Professional Spanish": `20936000000416029`
- Org ID: `2738724`
- Caja Chica Kareen: `20936000001332007`
- Caja Chica Jairo: `20936000001332003`
- Bancomer 7662 (Kareen): `20936000000947049`
- Bancomer fiscal 5496: `20936000003604009`

---

## Mira Research Requests

For Tier 1 leads (>$50K) with no client file:
```bash
kimaki send --channel 1481866634242031636 --prompt "Mira: where-are-they-now for [LEAD NAME]. Last contact [WHEN], asked about [WHAT]. Need: current status, timing signals, safe outreach angle. Output to businesses/nomadixgear-sa/enchantents/clients/[slug]/research/where-are-they-now.md. For: Skye" --user "Skye"
```

---

## Reasoning Audit Format

Every email draft MUST have a matching reasoning audit file at `/clients/[LEAD-NAME]/comms/[DATE]-[TOUCH-TYPE]-reasoning.md`.
See OPS.md for the full format template.
