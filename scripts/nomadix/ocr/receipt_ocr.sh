#!/bin/bash
# receipt_ocr.sh — Extract structured data from receipt image using Gemini API
# Usage: ./receipt_ocr.sh /path/to/image.jpg
# Returns: JSON with date, vendor, total, line_items

set -e

IMAGE_PATH="$1"
API_KEY="${GOOGLE_API_KEY:-AIzaSyDy_qP37TM0QKUHNYxc0UtWbVD8aaNmFag}"
MODEL="gemini-2.5-flash-lite"
TMPDIR_WORK=$(mktemp -d)
trap "rm -rf $TMPDIR_WORK" EXIT

if [ -z "$IMAGE_PATH" ]; then
  echo '{"error":"No image path provided. Usage: receipt_ocr.sh /path/to/image.jpg"}' >&2
  exit 1
fi

if [ ! -f "$IMAGE_PATH" ]; then
  echo "{\"error\":\"File not found: $IMAGE_PATH\"}" >&2
  exit 1
fi

# Build and send request via Python (avoids shell escaping issues)
python3 - "$IMAGE_PATH" "$API_KEY" "$MODEL" "$TMPDIR_WORK" << 'PYEOF'
import sys, json, base64, urllib.request, urllib.error, os

image_path = sys.argv[1]
api_key = sys.argv[2]
model = sys.argv[3]
tmpdir = sys.argv[4]

# Detect MIME type
ext = os.path.splitext(image_path)[1].lower()
mime_map = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
            '.gif': 'image/gif', '.webp': 'image/webp', '.heic': 'image/heic'}
mime_type = mime_map.get(ext, 'image/jpeg')

# Read and encode image
with open(image_path, 'rb') as f:
    image_b64 = base64.b64encode(f.read()).decode('utf-8')

prompt = """You are a receipt OCR assistant. Extract ALL information from this receipt image.
Return ONLY valid JSON (no markdown, no explanation) in this exact format:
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
If a field is not visible, use null. For amounts, use numbers not strings."""

payload = {
    'contents': [{
        'parts': [
            {'text': prompt},
            {'inline_data': {'mime_type': mime_type, 'data': image_b64}}
        ]
    }],
    'generationConfig': {
        'responseMimeType': 'application/json',
        'temperature': 0.1
    }
}

url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
req = urllib.request.Request(url,
    data=json.dumps(payload).encode('utf-8'),
    headers={'Content-Type': 'application/json'},
    method='POST')

try:
    with urllib.request.urlopen(req, timeout=30) as response:
        resp = json.loads(response.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    error_body = e.read().decode('utf-8')
    try:
        err = json.loads(error_body)
        print(json.dumps({'error': err.get('error', {}).get('message', 'API error'), 'code': e.code}))
    except:
        print(json.dumps({'error': f'HTTP {e.code}', 'body': error_body[:300]}))
    sys.exit(1)

# Extract content
try:
    text = resp['candidates'][0]['content']['parts'][0]['text']
    result = json.loads(text)
    print(json.dumps(result, ensure_ascii=False, indent=2))
except json.JSONDecodeError:
    # Return raw text if not valid JSON
    print(json.dumps({'raw_text': text, 'note': 'Could not parse as JSON'}))
except Exception as e:
    print(json.dumps({'error': str(e), 'raw': str(resp)[:500]}))
    sys.exit(1)
PYEOF
