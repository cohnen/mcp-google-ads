#!/usr/bin/env python3
"""
Receipt OCR Processor for Nomadixgear
Extracts structured data from receipt images using Google Cloud Vision API

Usage:
    python ocr_processor.py --inbox /path/to/inbox --credentials /path/to/credentials.json
"""

import os
import re
import json
import logging
import argparse
from pathlib import Path
from datetime import datetime
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, asdict

from google.cloud import vision
from dotenv import load_dotenv

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@dataclass
class ExtractionResult:
    """Structured receipt extraction with confidence scores"""
    confidence: float
    date: Optional[str] = None
    date_confidence: float = 0.0
    vendor: Optional[str] = None
    vendor_confidence: float = 0.0
    amount: Optional[float] = None
    amount_confidence: float = 0.0
    total: Optional[float] = None
    total_confidence: float = 0.0
    line_items: List[Dict] = None
    raw_text: str = ""
    notes: List[str] = None

    def __post_init__(self):
        if self.line_items is None:
            self.line_items = []
        if self.notes is None:
            self.notes = []


class ReceiptParser:
    """Parse receipt text for Mexico market receipts (Spanish/English)"""

    # Date patterns (Spanish and English)
    DATE_PATTERNS = [
        # DD/MM/YYYY or DD-MM-YYYY
        r'\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})\b',
        # YYYY-MM-DD (ISO)
        r'\b(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\b',
        # Month names in Spanish/English
        r'\b(\d{1,2})\s+(?:de\s+)?(enero|feb|febrero|mar|marzo|abr|abril|may|junio|jul|julio|ago|agosto|sep|septiembre|oct|octubre|nov|noviembre|dic|diciembre|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b.*?(\d{2,4})',
    ]

    # Amount patterns (currency symbols, thousand separators)
    # More restrictive to avoid picking up RFC numbers, phone numbers, etc.
    AMOUNT_PATTERNS = [
        r'\$\s*([\d,]+\.\d{2})',  # $1,234.56 (with cents)
        r'\$\s*([\d,]+\d{2})',     # $12345 (Mexico format)
        r'([\$])\s*([\d,]+\.\d{2})\b',  # $ 1,234.56 with space
    ]

    # Total keywords (Spanish and English)
    TOTAL_KEYWORDS = [
        r'total[\s:]*(general)?',
        r'suma\s+total',
        r'importe\s+total',
        r'cantidad\s+total',
    ]

    def __init__(self):
        self.confidence_threshold = 0.7

    def parse(self, full_text_annotation) -> ExtractionResult:
        """Extract structured data from Vision API response"""
        result = ExtractionResult(confidence=0.0, raw_text="")
        
        # Extract full text with confidence tracking
        all_text = ""
        total_confidence = 0
        confidence_count = 0

        for page in full_text_annotation.pages:
            for block in page.blocks:
                for paragraph in block.paragraphs:
                    paragraph_text = ""
                    paragraph_conf = 0
                    word_count = 0
                    
                    for word in paragraph.words:
                        word_text = ''.join([symbol.text for symbol in word.symbols])
                        paragraph_text += word_text + " "
                        
                        # Average symbol confidence
                        avg_symbol_conf = sum(s.confidence for s in word.symbols) / len(word.symbols)
                        paragraph_conf += avg_symbol_conf
                        word_count += 1
                    
                    if word_count > 0:
                        total_confidence += paragraph_conf / word_count
                        confidence_count += 1
                        all_text += paragraph_text + "\n"

        if confidence_count > 0:
            result.confidence = total_confidence / confidence_count
        result.raw_text = all_text

        # Extract fields
        result.date, result.date_confidence = self._extract_date(all_text)
        result.vendor, result.vendor_confidence = self._extract_vendor(all_text)
        result.amount, result.amount_confidence = self._extract_amount(all_text)
        result.total, result.total_confidence = self._extract_total(all_text)
        result.line_items = self._extract_line_items(all_text)

        # Flag low confidence extractions
        if result.date and result.date_confidence < self.confidence_threshold:
            result.notes.append(f"Low confidence date extraction: {result.date_confidence:.2f}")
        if result.total and result.total_confidence < self.confidence_threshold:
            result.notes.append(f"Low confidence total extraction: {result.total_confidence:.2f}")

        return result

    def _extract_date(self, text: str) -> Tuple[Optional[str], float]:
        """Extract date with confidence scoring"""
        # First try standard formats
        for pattern in self.DATE_PATTERNS[:2]:  # DD/MM/YYYY and YYYY-MM-DD
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                # Try to normalize date format
                try:
                    groups = match.groups()
                    if len(groups) == 3:
                        # Determine format based on pattern length
                        if re.search(r'\d{4}', groups[0]):
                            # YYYY-MM-DD
                            date_obj = datetime.strptime(f"{groups[0]}-{groups[1]}-{groups[2]}", "%Y-%m-%d")
                        elif re.search(r'\d{2,4}', groups[2]):
                            # DD/MM/YYYY
                            year = groups[2] if len(groups[2]) == 4 else f"20{groups[2]}"
                            date_obj = datetime.strptime(f"{groups[0]}/{groups[1]}/{year}", "%d/%m/%Y")
                        else:
                            continue
                        
                        return date_obj.isoformat(), 0.85
                except Exception as e:
                    logger.warning(f"Date parsing error: {e}")
                    continue

        # Try Spanish month name format: "16 de febrero de 2026"
        month_name_pattern = r'(\d{1,2})\s+de\s+([a-zA-Záéíóúñ]+)\s+de\s+(\d{4})'
        match = re.search(month_name_pattern, text, re.IGNORECASE)
        if match:
            day = match.group(1)
            month_name = match.group(2).lower()
            year = match.group(3)
            
            month_num = self._month_name_to_num(month_name)
            if month_num:
                try:
                    date_obj = datetime.strptime(f"{day}/{month_num}/{year}", "%d/%m/%Y")
                    return date_obj.isoformat(), 0.85
                except Exception as e:
                    logger.warning(f"Spanish date parsing error: {e}")

        return None, 0.0

    def _month_name_to_num(self, month_name: str) -> Optional[int]:
        """Convert Spanish/English month name to number"""
        months = {
            # English
            'jan': 1, 'january': 1,
            'feb': 2, 'february': 2,
            'mar': 3, 'march': 3,
            'apr': 4, 'april': 4,
            'may': 5,
            'jun': 6, 'june': 6,
            'jul': 7, 'july': 7,
            'aug': 8, 'august': 8,
            'sep': 9, 'september': 9,
            'oct': 10, 'october': 10,
            'nov': 11, 'november': 11,
            'dec': 12, 'december': 12,
            # Spanish
            'enero': 1,
            'feb': 2, 'febrero': 2,
            'mar': 3, 'marzo': 3,
            'abr': 4, 'abril': 4,
            'may': 5,
            'jun': 6, 'junio': 6,
            'jul': 7, 'julio': 7,
            'ago': 8, 'agosto': 8,
            'sep': 9, 'septiembre': 9,
            'oct': 10, 'octubre': 10,
            'nov': 11, 'noviembre': 11,
            'dic': 12, 'diciembre': 12,
        }
        # Normalize accented characters
        normalized = month_name.lower().replace('á', 'a').replace('é', 'e').replace('í', 'i').replace('ó', 'o').replace('ú', 'u').replace('ñ', 'n')
        return months.get(normalized) or months.get(month_name.lower())

    def _extract_vendor(self, text: str) -> Tuple[Optional[str], float]:
        """Extract vendor/merchant name with confidence"""
        lines = text.split('\n')
        
        # Vendor is typically in first few lines, centered, uppercase
        vendor_candidates = []
        
        for i, line in enumerate(lines[:5]):
            line = line.strip()
            if len(line) > 3 and len(line) < 60:
                # Skip date lines
                if re.search(r'\d{1,2}[\/\-\.]', line):
                    continue
                # Skip address-like lines
                if any(word in line.lower() for word in ['calle', 'av', 'avenida', 'blvd', 'boulevard', 'col', 'colonia']):
                    continue
                vendor_candidates.append((line, i))
        
        if vendor_candidates:
            # Prefer first candidate, score by position
            best_vendor, position = vendor_candidates[0]
            confidence = max(0.6, 0.9 - (position * 0.1))
            return best_vendor, confidence
        
        return None, 0.0

    def _extract_amount(self, text: str) -> Tuple[Optional[float], float]:
        """Extract first amount (subtotal) with confidence"""
        amounts = []
        
        for pattern in self.AMOUNT_PATTERNS:
            for match in re.finditer(pattern, text):
                # Get the correct group based on pattern
                if match.lastindex == 1:
                    amount_str = match.group(1)
                elif match.lastindex >= 2:
                    amount_str = match.group(2)
                else:
                    continue
                
                amount_str = amount_str.replace(',', '')
                try:
                    amount = float(amount_str)
                    # Filter out unrealistic amounts (too small or too large)
                    if 0.50 <= amount <= 1000000:
                        amounts.append((amount, match.start()))
                except ValueError:
                    continue
        
        if amounts:
            # Sort by position and return first reasonable amount (usually subtotal)
            amounts.sort(key=lambda x: x[1])
            return amounts[0][0], 0.8
        return None, 0.0

    def _extract_total(self, text: str) -> Tuple[Optional[float], float]:
        """Extract total amount from total line with confidence"""
        lines = text.split('\n')
        
        for line in reversed(lines[-20:]):  # Check last 20 lines for total
            line_lower = line.lower()
            
            # Check if line contains total keyword
            if any(re.search(keyword, line_lower) for keyword in self.TOTAL_KEYWORDS):
                # Extract amount from this line
                for pattern in self.AMOUNT_PATTERNS:
                    match = re.search(pattern, line)
                    if match:
                        amount_str = match.group(1) if match.lastindex == 1 else match.group(2)
                        amount_str = amount_str.replace(',', '')
                        try:
                            amount = float(amount_str)
                            if amount > 0:
                                return amount, 0.9
                        except ValueError:
                            continue
        
        return None, 0.0

    def _extract_line_items(self, text: str) -> List[Dict]:
        """Extract line items from receipt text"""
        items = []
        lines = text.split('\n')
        
        # Skip header and footer
        content_lines = lines[5:-10]
        
        for line in content_lines:
            line = line.strip()
            
            # Skip empty lines and keywords
            if not line or len(line) < 5:
                continue
            if any(keyword in line.lower() for keyword in ['total', 'subtotal', 'impuesto', 'tax', 'iva', 'cambio', 'change']):
                continue
            
            # Look for patterns like: ITEM_NAME $12.34 or ITEM_NAME 2 $12.34
            amount_match = re.search(r'\$?\s*([\d,]+\.?\d*)\s*$', line)
            if amount_match:
                item_name = line[:amount_match.start()].strip()
                amount_str = amount_match.group(1).replace(',', '')
                try:
                    amount = float(amount_str)
                    if amount > 0 and len(item_name) > 2:
                        items.append({
                            'description': item_name,
                            'amount': amount,
                            'confidence': 0.7
                        })
                except ValueError:
                    continue
        
        return items[:20]  # Limit to first 20 items


class ReceiptOCRProcessor:
    """Main OCR processor for receipt images"""

    def __init__(self, credentials_path: str):
        """Initialize Vision API client"""
        os.environ['GOOGLE_APPLICATION_CREDENTIALS'] = credentials_path
        self.client = vision.ImageAnnotatorClient()
        self.parser = ReceiptParser()

    def process_image(self, image_path: str) -> ExtractionResult:
        """Process a single receipt image"""
        logger.info(f"Processing image: {image_path}")
        
        # Read image file
        with open(image_path, 'rb') as image_file:
            content = image_file.read()
        
        image = vision.Image(content=content)
        
        try:
            # Use DOCUMENT_TEXT_DETECTION for dense document text
            response = self.client.document_text_detection(image=image)
            full_text_annotation = response.full_text_annotation
            
            if response.error.message:
                logger.error(f"Vision API error: {response.error.message}")
                raise Exception(f"Vision API error: {response.error.message}")
            
            # Parse extracted text
            result = self.parser.parse(full_text_annotation)
            
            logger.info(f"Extracted confidence: {result.confidence:.2f}")
            if result.date:
                logger.info(f"Date: {result.date} (confidence: {result.date_confidence:.2f})")
            if result.vendor:
                logger.info(f"Vendor: {result.vendor} (confidence: {result.vendor_confidence:.2f})")
            if result.total:
                logger.info(f"Total: ${result.total:.2f} (confidence: {result.total_confidence:.2f})")
            logger.info(f"Line items: {len(result.line_items)}")
            
            return result
            
        except Exception as e:
            logger.error(f"Error processing image {image_path}: {e}")
            raise

    def process_receipt(self, receipt_json_path: str) -> Dict:
        """Process a receipt JSON file and update with OCR data"""
        logger.info(f"Processing receipt JSON: {receipt_json_path}")
        
        # Load receipt JSON
        with open(receipt_json_path, 'r', encoding='utf-8') as f:
            receipt = json.load(f)
        
        # Get image path
        media_path = receipt.get('mediaPath')
        if not media_path or not os.path.exists(media_path):
            error_msg = f"Media file not found: {media_path}"
            logger.error(error_msg)
            receipt['ocrStatus'] = 'error'
            receipt['ocrError'] = error_msg
            return receipt
        
        # Process image
        try:
            result = self.process_image(media_path)
            
            # Update receipt with extracted data
            receipt['ocrData'] = {
                'extractedAt': datetime.now().isoformat(),
                'confidence': result.confidence,
                'date': result.date,
                'vendor': result.vendor,
                'amount': result.amount,
                'total': result.total,
                'lineItems': result.line_items,
                'rawText': result.raw_text[:2000],  # Truncate for storage
                'notes': result.notes
            }
            
            # Update status based on confidence
            if result.confidence >= 0.8:
                receipt['status'] = 'ocr_complete'
                receipt['ocrStatus'] = 'high_confidence'
            elif result.confidence >= 0.5:
                receipt['status'] = 'ocr_review'
                receipt['ocrStatus'] = 'medium_confidence'
                receipt['requiresReview'] = True
            else:
                receipt['status'] = 'ocr_failed'
                receipt['ocrStatus'] = 'low_confidence'
                receipt['requiresReview'] = True
            
            receipt['needsOCR'] = False
            receipt['ocrProcessed'] = True
            
            # Save updated receipt
            with open(receipt_json_path, 'w', encoding='utf-8') as f:
                json.dump(receipt, f, indent=2, ensure_ascii=False)
            
            logger.info(f"Successfully processed receipt: {receipt['receiptId']}")
            
        except Exception as e:
            logger.error(f"Failed to process receipt: {e}")
            receipt['status'] = 'ocr_failed'
            receipt['ocrError'] = str(e)
            receipt['requiresReview'] = True
            
            # Save error state
            with open(receipt_json_path, 'w', encoding='utf-8') as f:
                json.dump(receipt, f, indent=2, ensure_ascii=False)
        
        return receipt

    def process_inbox(self, inbox_path: str, status_filter: str = 'pending_ocr') -> List[Dict]:
        """Process all pending receipts in inbox"""
        logger.info(f"Processing inbox: {inbox_path}")
        
        results = []
        inbox = Path(inbox_path)
        
        # Find all receipt JSON files
        receipt_files = sorted(inbox.glob('receipt-*.json'))
        
        for receipt_file in receipt_files:
            try:
                with open(receipt_file, 'r') as f:
                    receipt = json.load(f)
                
                # Check status
                if status_filter and receipt.get('status') != status_filter:
                    logger.info(f"Skipping {receipt_file.name}: status={receipt.get('status')}")
                    continue
                
                if not receipt.get('needsOCR', False):
                    logger.info(f"Skipping {receipt_file.name}: needsOCR=False")
                    continue
                
                result = self.process_receipt(str(receipt_file))
                results.append(result)
                
            except Exception as e:
                logger.error(f"Error processing {receipt_file}: {e}")
                results.append({
                    'file': str(receipt_file),
                    'error': str(e)
                })
        
        # Summary
        successful = sum(1 for r in results if 'error' not in r)
        logger.info(f"Processed {len(results)} receipts: {successful} successful, {len(results)-successful} failed")
        
        return results


def main():
    parser = argparse.ArgumentParser(description='Process receipt images with Google Cloud Vision OCR')
    parser.add_argument('--inbox', required=True, help='Path to inbox directory')
    parser.add_argument('--credentials', required=True, help='Path to Google Cloud credentials JSON')
    parser.add_argument('--file', help='Process specific receipt JSON file')
    parser.add_argument('--status', default='pending_ocr', help='Filter by status (default: pending_ocr)')
    parser.add_argument('--dry-run', action='store_true', help='Dry run (don\'t update JSON files)')
    
    args = parser.parse_args()
    
    # Initialize processor
    try:
        processor = ReceiptOCRProcessor(args.credentials)
    except Exception as e:
        logger.error(f"Failed to initialize processor: {e}")
        return 1
    
    if args.file:
        # Process single file
        result = processor.process_receipt(args.file)
        print(json.dumps(result, indent=2, ensure_ascii=False))
    else:
        # Process inbox
        results = processor.process_inbox(args.inbox, args.status)
        print(json.dumps(results, indent=2, ensure_ascii=False))
    
    return 0


if __name__ == '__main__':
    exit(main())
