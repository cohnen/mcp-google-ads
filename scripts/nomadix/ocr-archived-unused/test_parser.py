#!/usr/bin/env python3
"""
Test the ReceiptParser with sample receipt text
This tests the parsing logic without requiring Google Cloud credentials
"""

import json
from ocr_processor import ReceiptParser, ExtractionResult
from unittest.mock import Mock

# Sample Mexican receipt texts (Spanish)
SAMPLE_RECEIPT_UBER = """
UBER MEXICO SA DE CV
RFC: UME901010QZ1
Fecha: 15/02/2026
Hora: 14:32:15

Viaje: Centro - Sur
Distancia: 12.5 km
Tarifa: $245.50

------------------------------------------------
TOTAL: $245.50
IVA (16%): $33.76

Gracias por viajar con Uber
""".strip()

SAMPLE_RECEIPT_OXXO = """
OXXO
Tienda: OXXO CENTRO
Direccion: Av. Juarez 123, Centro
Ciudad: Mexico, DF

Fecha: 14/02/2026
Hora: 09:15:00

Cant.  Descripcion           Precio  Importe
1      Refresco Cola 600ml    $18.00  $18.00
2      Paquete Galletas       $25.00  $50.00
1      Aguacate (pza)         $35.00  $35.00

------------------------------------------
Subtotal:                     $103.00
IVA (16%):                    $16.48
TOTAL:                        $119.48

Pago: Efectivo
Cambio: $30.52

Gracias por su compra
""".strip()

SAMPLE_RECEIPT_GAS = """
PEMEX
Gasolinera #9876
Ubicacion: Av. Revolucion 456

Fecha: 16 de febrero de 2026
Hora: 08:45:00

Producto          Cantidad    Precio    Importe
Magna             25.50 L     $23.50    $599.25

-----------------------------------
TOTAL:                        $599.25
IVA INCLUIDO

Forma de pago: Tarjeta
""".strip()

def create_mock_annotation(text):
    """Create mock Vision API response with sample text"""
    mock_page = Mock()
    
    # Create mock blocks with paragraphs
    mock_block = Mock()
    mock_paragraph = Mock()
    
    # Split text into lines for paragraphs
    lines = text.split('\n')
    
    paragraphs = []
    for line in lines:
        if not line.strip():
            continue  # Skip empty lines
        
        para = Mock()
        word = Mock()
        
        # Create symbols for each character (simplified)
        symbols = []
        for char in line:
            sym = Mock()
            sym.text = char
            sym.confidence = 0.95  # High confidence for test
            symbols.append(sym)
        
        # Ensure at least one symbol
        if not symbols:
            sym = Mock()
            sym.text = ' '
            sym.confidence = 0.95
            symbols.append(sym)
        
        word.symbols = symbols
        
        para.words = [word]
        paragraphs.append(para)
    
    mock_block.paragraphs = paragraphs
    mock_page.blocks = [mock_block]
    
    mock_annotation = Mock()
    mock_annotation.pages = [mock_page]
    
    return mock_annotation

def test_receipt(text, name):
    """Test parsing a receipt"""
    print(f"\n{'='*60}")
    print(f"Testing: {name}")
    print(f"{'='*60}")
    
    parser = ReceiptParser()
    mock_annotation = create_mock_annotation(text)
    
    result = parser.parse(mock_annotation)
    
    print(f"\n📊 Overall Confidence: {result.confidence:.2f}")
    print(f"📅 Date: {result.date or 'Not found'} (confidence: {result.date_confidence:.2f})")
    print(f"🏪 Vendor: {result.vendor or 'Not found'} (confidence: {result.vendor_confidence:.2f})")
    print(f"💵 Amount: ${result.amount or 'Not found'} (confidence: {result.amount_confidence:.2f})")
    print(f"💰 Total: ${result.total or 'Not found'} (confidence: {result.total_confidence:.2f})")
    
    print(f"\n📋 Line Items ({len(result.line_items)}):")
    for item in result.line_items[:5]:
        print(f"  • {item.get('description', 'Unknown')}: ${item.get('amount', 0):.2f} (confidence: {item.get('confidence', 0):.2f})")
    
    if result.notes:
        print(f"\n⚠️  Notes:")
        for note in result.notes:
            print(f"  • {note}")
    
    # Show status determination
    if result.confidence >= 0.8:
        status = "✅ ocr_complete (high_confidence)"
    elif result.confidence >= 0.5:
        status = "⚠️  ocr_review (medium_confidence)"
    else:
        status = "❌ ocr_failed (low_confidence)"
    print(f"\n📌 Recommended Status: {status}")
    
    return result

def main():
    print("\n" + "="*60)
    print("RECEIPT PARSER TEST SUITE")
    print("="*60)
    
    results = []
    
    # Test different receipt types
    results.append({
        'name': 'Uber Receipt',
        'result': test_receipt(SAMPLE_RECEIPT_UBER, "Uber Receipt")
    })
    
    results.append({
        'name': 'OXXO Receipt',
        'result': test_receipt(SAMPLE_RECEIPT_OXXO, "OXXO Receipt")
    })
    
    results.append({
        'name': 'PEMEX Gas Receipt',
        'result': test_receipt(SAMPLE_RECEIPT_GAS, "PEMEX Gas Receipt")
    })
    
    # Summary
    print(f"\n{'='*60}")
    print("SUMMARY")
    print(f"{'='*60}")
    
    high_conf = sum(1 for r in results if r['result'].confidence >= 0.8)
    med_conf = sum(1 for r in results if 0.5 <= r['result'].confidence < 0.8)
    low_conf = sum(1 for r in results if r['result'].confidence < 0.5)
    
    print(f"\nTotal Receipts Tested: {len(results)}")
    print(f"✅ High Confidence (>0.8): {high_conf}")
    print(f"⚠️  Medium Confidence (0.5-0.8): {med_conf}")
    print(f"❌ Low Confidence (<0.5): {low_conf}")
    
    print(f"\n{'='*60}")
    print("✨ Parser testing complete!")
    print(f"{'='*60}\n")

if __name__ == '__main__':
    main()
