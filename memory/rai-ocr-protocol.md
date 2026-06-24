# Rai OCR Protocol — Receipt Image Processing
**Context:** OpenClaw's image tool is broken (returns 400 errors). Rai must use script instead.

## Script Location
**Path:** `/Users/clawdbot/clawd/scripts/nomadix/ocr/receipt_ocr.sh`

## Script Status
- Tested and working
- Uses Gemini API directly (bypasses OpenClaw's broken integration)
- Returns structured JSON (date, vendor, total, line_items)
- Tested with multiple images

## Protocol for Rai
When you receive a receipt image via WhatsApp:

1. **Save the image** (WhatsApp provides path like `/tmp/whatsapp-image.jpg`)
2. **Run OCR script** via `exec` tool:
 ```bash
 /Users/clawdbot/clawd/scripts/nomadix/ocr/receipt_ocr.sh /path/to/receipt.jpg
 ```
3. **Parse the JSON output**
4. **Create Zoho bill draft** using extracted data
5. **Present draft** to user for confirmation
6. **Wait for "yes"** before submitting to Zoho

## Script Output Format
```json
{
 "date": "YYYY-MM-DD or null",
 "vendor": "store/company name or null",
 "subtotal": 0.00,
 "tax": 0.00,
 "total": 0.00,
 "currency": "MXN or USD or null",
 "payment_method": "cash/card/transfer or null",
 "line_items": [
 {"description": "item name", "qty": 1, "unit_price": 0.00, "amount": 0.00}
 ],
 "notes": "any other relevant info or null",
 "confidence": 0.95
}

## CRITICAL RULE
**NEVER use the `image` tool directly** — it will fail with 400 errors. Always use the OCR script via `exec`.

## If OCR Returns Null/Missing Data
- Ask user for clarification on specific missing fields
- Don't guess on amounts or vendors
- Flag low-confidence extractions for manual review

---

*Created: 2026-02-27*
*Last tested: gemini-2.5-flash-lite API working*