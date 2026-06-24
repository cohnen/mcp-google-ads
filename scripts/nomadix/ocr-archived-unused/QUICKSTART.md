# Quick Start Guide - Receipt OCR Processor

## Setup (5 minutes)

### 1. Get Google Cloud Credentials
```bash
cd /Users/clawdbot/clawd/scripts/nomadix/ocr
./setup.sh
```

Follow the prompts to:
- Create Google Cloud project
- Enable Vision API, Create service account, Generate credentials.json

### 2. Test Parser (No API Required)
source venv/bin/activate
python test_parser.py

This validates parsing logic with sample Mexican receipts.

### 3. Process Your First Receipt
python ocr_processor.py \
 --inbox /Users/Shared/nomadixgear/inbox \
 --credentials credentials.json \
 --file /Users/Shared/nomadixgear/inbox/receipt-20260215-2111.json

## Common Commands

### Process All Pending Receipts
--credentials credentials.json

### Process Specific Receipt
--file /path/to/receipt.json

### Check Status
cd /Users/Shared/nomadixgear/inbox
cat receipt-*.json | jq '.status, .ocrStatus'

## What Gets Extracted
**Date**, Description=Receipt date (DD/MM/YYYY or Spanish format), Confidence Threshold=0.85
**Vendor**, Description=Merchant/store name, Confidence Threshold=0.90
**Amount**, Description=Subtotal amount, Confidence Threshold=0.80
**Total**, Description=Final total with tax, Confidence Threshold=0.90
**Line Items**, Description=Item descriptions & amounts, Confidence Threshold=0.70

## Status Workflow
pending_ocr → [OCR Processing] →
 ├── ocr_complete (confidence ≥ 0.8) → Ready for Zoho
 ├── ocr_review (confidence 0.5-0.8) → Manual review required
 └── ocr_failed (confidence < 0.5) → Manual entry required

## Troubleshooting

### "Media file not found"
- Check `mediaPath` in receipt JSON
- Verify image exists

### "Vision API error: PERMISSION_DENIED"
- Service account needs `roles/visionai.user`
- API must be enabled in Google Cloud Console

### Low confidence extractions
- Check image quality (resolution, lighting)
- Ensure receipt is not rotated
- Verify receipt language (Spanish/English supported)

## Cost
- **Free tier**: 1,000 requests/month
- **Beyond free**: $1.50 per 1,000 requests
- Monitor: https://console.cloud.google.com/apis/dashboard

## Next Steps
1. Test with sample receipts
2. Review extracted fields
3. ⏭️ Integrate with Zoho Books (use `ocrData` fields)
4. ⏭️ Set up automated processing (cron or workflow)

## Need Help?
Check `README.md` for detailed documentation.