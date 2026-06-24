#!/bin/bash
# Setup script for Google Cloud Vision credentials

set -e

echo "=========================================="
echo "Nomadixgear OCR Processor Setup"
echo "=========================================="
echo ""

# Check if credentials already exist
CREDENTIALS_FILE="$(dirname "$0")/credentials.json"
if [ -f "$CREDENTIALS_FILE" ]; then
    echo "⚠️  Credentials file already exists: $CREDENTIALS_FILE"
    echo "Skipping setup. To re-create, remove the file first:"
    echo "  rm $CREDENTIALS_FILE"
    exit 0
fi

echo "Step 1: Create Google Cloud Project"
echo "------------------------------------"
echo "1. Go to https://console.cloud.google.com/"
echo "2. Create a new project or select existing"
echo "3. Copy your Project ID"
echo ""
read -p "Enter your Project ID: " PROJECT_ID

echo ""
echo "Step 2: Enable Vision API"
echo "-------------------------"
echo "Run this command in your terminal:"
echo ""
echo "  gcloud services enable vision.googleapis.com --project=$PROJECT_ID"
echo ""
read -p "Press Enter after enabling the API..."

echo ""
echo "Step 3: Create Service Account"
echo "------------------------------"
echo "Run these commands:"
echo ""
echo "  gcloud iam service-accounts create nomadixgear-ocr \\"
echo "      --display-name=\"Nomadixgear OCR Service\" \\"
echo "      --project=$PROJECT_ID"
echo ""
echo "  gcloud projects add-iam-policy-binding $PROJECT_ID \\"
echo "      --member=\"serviceAccount:nomadixgear-ocr@$PROJECT_ID.iam.gserviceaccount.com\" \\"
echo "      --role=\"roles/visionai.user\""
echo ""
read -p "Press Enter after creating service account..."

echo ""
echo "Step 4: Create Service Account Key"
echo "----------------------------------"
echo "Run this command:"
echo ""
echo "  gcloud iam service-accounts keys create credentials.json \\"
echo "      --iam-account=\"nomadixgear-ocr@$PROJECT_ID.iam.gserviceaccount.com\" \\"
echo "      --project=$PROJECT_ID"
echo ""
read -p "Press Enter after creating key..."

echo ""
echo "Step 5: Move Key to Project"
echo "--------------------------"
echo "Run this command:"
echo ""
echo "  mv credentials.json /Users/clawdbot/clawd/scripts/nomadix/ocr/"
echo "  chmod 600 /Users/clawdbot/clawd/scripts/nomadix/ocr/credentials.json"
echo ""
read -p "Press Enter after moving key..."

# Verify key exists
if [ -f "$CREDENTIALS_FILE" ]; then
    echo ""
    echo "✅ Setup complete!"
    echo ""
    echo "Credentials file: $CREDENTIALS_FILE"
    echo ""
    echo "Next steps:"
    echo "1. Activate virtual environment:"
    echo "   cd /Users/clawdbot/clawd/scripts/nomadix/ocr"
    echo "   source venv/bin/activate"
    echo ""
    echo "2. Test with sample receipt:"
    echo "   python ocr_processor.py \\"
    echo "       --inbox /Users/Shared/nomadixgear/inbox \\"
    echo "       --credentials credentials.json \\"
    echo "       --file /Users/Shared/nomadixgear/inbox/receipt-20260215-2111.json"
    echo ""
else
    echo ""
    echo "❌ Setup incomplete. Credentials file not found."
    echo "Please ensure you moved credentials.json to the correct location."
    exit 1
fi
