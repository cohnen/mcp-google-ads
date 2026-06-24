# Receipt OCR Processor for Nomadixgear
Production-ready OCR pipeline that processes WhatsApp receipt images and extracts structured data for Zoho Books expense creation.

## Features
- **Google Cloud Vision API** integration (free tier: 1,000 requests/month)
- **Bilingual receipt parsing** - Supports Spanish/English receipts (Mexico market)
- **Confidence scoring** - Flags low-confidence extractions for manual review
- **Structured output** - Extracts date, vendor, amount, total, line items
- **Document text detection** - Optimized for dense receipt layouts
- **Error handling & retries** - Robust production pipeline
- **JSON update workflow** - Enriches existing receipt metadata

## Requirements

### Google Cloud Setup
1. **Create a Google Cloud Project**
 - Go to [Google Cloud Console](https://console.cloud.google.com/)
 - Create a new project or use existing one

2. **Enable Vision API**
 ```bash
 gcloud services enable vision.googleapis.com
 ```

3. **Create Service Account**
 gcloud iam service-accounts create nomadixgear-ocr \
 --display-name="Nomadixgear OCR Service"

4. **Grant Vision API Role**
 gcloud projects add-iam-policy-binding PROJECT_ID \
 --member="serviceAccount:nomadixgear-ocr@PROJECT_ID.iam.gserviceaccount.com" \
 --role="roles/visionai.user"

5. **Create Service Account Key**
 gcloud iam service-accounts keys create credentials.json \
 --iam-account="nomadixgear-ocr@PROJECT_ID.iam.gserviceaccount.com"

6. **Move key to project**
 mv credentials.json /Users/clawdbot/clawd/scripts/nomadix/ocr/
 chmod 600 credentials.json # Secure the key

### Python Environment
The script uses a virtual environment. Dependencies are already installed in the `venv` directory.

If you need to reinstall:
cd /Users/clawdbot/clawd/scripts/nomadix/ocr
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

## Directory Structure
/Users/clawdbot/clawd/scripts/nomadix/ocr/
├── ocr_processor.py # Main OCR processor script
├── .env.example # Environment variables template
├── credentials.json # Google Cloud service account key (NOT in git)
├── requirements.txt # Python dependencies
├── venv/ # Python virtual environment
└── README.md # This file

/Users/Shared/nomadixgear/inbox/
├── receipt-*.json # Receipt metadata files
└── [media files] # Receipt images (referenced in JSON)

## Usage

### Process All Pending Receipts
python ocr_processor.py \
 --inbox /Users/Shared/nomadixgear/inbox \
 --credentials credentials.json

### Process Specific Receipt
--credentials credentials.json \
 --file /Users/Shared/nomadixgear/inbox/receipt-20260215-2111.json

# Only process receipts with status='pending_ocr' (default)
--status pending_ocr

# Process all receipts regardless of status
--status ""

## Receipt JSON Format

### Input Format
```json
{
 "receiptId": "REC-20260215-001",
 "timestamp": "2026-02-15T21:11:00-06:00",
 "source": "whatsapp",
 "from": "+5212281698360",
 "mediaPath": "/path/to/receipt.jpg",
 "description": "Gastos transporte Instalacion Dakini estacas",
 "category": "transportation",
 "project": "Dakini",
 "expenseType": "installation",
 "lineItems": [],
 "status": "pending_ocr",
 "needsOCR": true,
 "requiresReview": false
}

### Output Format (After OCR)
"status": "ocr_complete",
 "ocrStatus": "high_confidence",
 "needsOCR": false,
 "ocrProcessed": true,
 "requiresReview": false,
 "ocrData": {
 "extractedAt": "2026-02-16T12:00:00-06:00",
 "confidence": 0.85,
 "date": "2026-02-15T00:00:00",
 "vendor": "UBER MEXICO SA DE CV",
 "amount": 245.50,
 "total": 245.50,
 "lineItems": [
 "description": "Viaje Centro-Sur",
 "confidence": 0.7
 ],
 "rawText": "UBER MEXICO SA DE CV\nFecha: 15/02/2026...\n",
 "notes": []

## OCR Status Values
`pending_ocr`, Description=Receipt awaiting OCR processing, Action=Queue for processing
`ocr_complete`, Description=High-confidence extraction (>0.8), Action=Ready for Zoho sync
`ocr_review`, Description=Medium-confidence extraction (0.5-0.8), Action=Manual review required
`ocr_failed`, Description=Low-confidence extraction (<0.5), Action=Requires reprocessing or manual entry

## Confidence Scoring
- **Overall confidence**: Average of all field confidence scores
- **High confidence (>0.8)**: Auto-approved for Zoho Books
- **Medium confidence (0.5-0.8)**: Flagged for manual review
- **Low confidence (<0.5)**: Failed extraction, manual entry required

## Error Handling

### Common Errors
1. **"Media file not found"**
 - Check `mediaPath` in receipt JSON
 - Verify image exists at specified location

2. **"Vision API error: PERMISSION_DENIED"**
 - Verify service account has Vision AI role
 - Check API is enabled in Google Cloud Console

3. **"Externally-managed-environment"**
 - Use the provided virtual environment
 - Run `source venv/bin/activate` before installing packages

### Logging
Logs are written to stdout with format:
2026-02-16 12:00:00 - ocr_processor - INFO - Processing image: /path/to/image.jpg
2026-02-16 12:00:01 - ocr_processor - INFO - Extracted confidence: 0.85

## Cost & Quotas
- **Google Cloud Vision API**: $1.50 per 1,000 requests (DOCUMENT_TEXT_DETECTION)
- **Free tier**: 1,000 requests/month
- **Free usage monitoring**: Check [Google Cloud Console](https://console.cloud.google.com/apis/dashboard)

## Next Steps
1. **Test with sample receipt**

2. **Review output** - Check extracted fields and confidence scores

3. **Integrate with Zoho Books** - Use `ocrData` fields to create expenses

4. **Set up automated processing** - Run via cron or workflow

## Troubleshooting

### Low Confidence Extractions
- Check image quality (resolution, lighting)
- Ensure receipt is not rotated
- Verify receipt language (Spanish/English supported)

### Missing Fields
- Line items may not be detected for complex layouts
- Vendor extraction works best for receipts with clear headers
- Date extraction handles common Mexican date formats

### Performance
- Processing time: ~2-5 seconds per receipt
- Batch processing recommended for multiple receipts

## Security Notes
- ️ **NEVER commit** `credentials.json` to version control
- Keep service account key secure (chmod 600)
- Rotate keys regularly via Google Cloud Console
- Use least-privilege IAM roles

## Development

### Running Tests
python -m pytest tests/

### Adding New Features
- Receipt patterns: Update `ReceiptParser` class
- New fields: Add extraction methods
- Language support: Extend pattern lists

## Support
For issues or questions:
1. Check logs for error messages
2. Verify Google Cloud credentials
3. Test with simple receipt image first