# Skydropx Skill Development Plan
*Created: 2026-02-03*
*Objective: Create an OpenClaw skill to automate shipping through Skydropx platform*

---

## API Overview
Skydropx provides two APIs:
1. **Standard API** (api.skydropx.com) - Token-based auth
2. **Pro API** (pro.skydropx.com) - OAuth 2.0 auth

### Key Endpoints
**Authentication**
- `/api/v1/oauth/token` - Get bearer token (Pro API)
- Token header: `Authorization: Token token=YOUR_API_KEY` (Standard API)

**Quotations**
- `POST /api/v1/quotations` - Get shipping rates
- Parameters: zip_from, zip_to, parcel, carriers (optional)
- Returns: Available rates with pricing, providers, delivery days

**Shipments**
- `GET /api/v1/shipments` - List all shipments
- `GET /api/v1/shipments/:id` - Get specific shipment
- `POST /api/v1/shipments` - Create new shipment

**Labels**
- `GET /api/v1/labels` - List all labels
- `GET /api/v1/labels/:id` - Get specific label
- `POST /api/v1/labels` - Generate label from rate_id

**Tracking (Radar API)**
- `GET /v1/shipments` - List shipments with status
- `GET /v1/shipments/:id` - Get shipment details
- `POST /v1/tracking` - Track multiple shipments

**Cancel Requests**
- `POST /api/v1/cancel_label_requests` - Cancel a label

**Consignment Notes (SAT - Mexican tax compliance)**
- `GET /api/v1/consignment_notes/categories/:id/subcategories` - Subcategories
- `GET /api/v1/consignment_notes/subcategories/:id/classes` - Product classes
- `GET /api/v1/consignment_notes/packagings` - Packaging codes

## Proposed Skill Structure
```
skydropx/
├── SKILL.md # Main skill file
├── scripts/
│ ├── oauth_token.py # OAuth 2.0 token management
│ ├── get_quote.py # Get shipping quotes
│ ├── create_shipment.py # Create shipment and generate label
│ ├── parse_spreadsheet.py # Extract and join shipment data from spreadsheet
│ │ # - Load 4 tables (shipment, boxes, items, address)
│ │ # - Join by shipment_id/reference
│ │ # - Build Skydropx API payload
│ └── zoho_bigin_client.py # Zoho Bigin API wrapper
└── references/
 ├── authentication.md # OAuth & token auth
 ├── api-endpoints.md # Complete API reference
 ├── cartaporte-codes.md # SAT codes for Mexico
 ├── workflows.md # Common shipping workflows
 ├── zoho-bigin-integration.md # Zoho Bigin API integration
 ├── email-templates.md # Client email templates
 └── examples.md # Usage examples

## SKILL.md Content Plan

### Frontmatter
```yaml
name: skydropx
description: Automate shipping operations through Skydropx platform including quotations, shipment creation, label generation, tracking, and cancellation. Use for domestic and international glamping tent shipments from Mexico to destinations like Qatar. Supports standard API (token auth) and Pro API (OAuth 2.0).

### Body Sections
1. **Quick Start**
 - Get API credentials (Client ID + Secret for Pro, or API Key for Standard)
 - Choose environment (Demo vs Production)
 - Authentication flow

2. **Authentication**
 - OAuth 2.0 (Pro API): `/api/v1/oauth/token`
 - Token lifecycle (2 hours, refresh mechanism)
 - Client ID and Secret storage (environment variables)

3. **Spreadsheet Integration**
 - Read shipment details from spreadsheet
 - Extract: addresses, parcel dimensions, weights, insurance values
 - Handle multiple shipments in batch

4. **Quotations**
 - Get shipping rates with insurance values
 - Present options to client (carrier, price, delivery days)
 - Select rate based on client choice

5. **Shipment Creation & Label Generation**
 - Create shipment with selected rate
 - Generate PDF label
 - Get tracking number

8. **Mexican Tax Compliance (Carta Porte)**
 - Required for all domestic shipments
 - Categories → Subcategories → Classes hierarchy
 - Packaging codes
 - When to provide (automatic for Pro API automations)

9. **Error Handling**
 - Common error codes (400, 401, 404, 500)
 - Rate limits (2 requests/second for Pro API)

## Reference Files Content Plan

### references/authentication.md
- OAuth 2.0 flow details
- Token request/response examples
- Refresh token mechanism
- Standard vs Pro API differences
- Environment URLs (Demo: api-demo.skydropx.com)

### references/api-endpoints.md
- Complete endpoint documentation
- Request/response examples for each endpoint
- Parameter descriptions
- Rate limits

### references/cartaporte-codes.md
- SAT Carta Porte categories list
- Subcategories by category
- Product classes with codes
- Packaging codes (e.g., "1H1" - Bidones de plástico)

### references/workflows.md
- **Domestic Shipment Workflow**
 1. Get quote with Carta Porte codes
 2. Select rate
 3. Create shipment with consignment_note_class_code and package_type
 4. Generate label
 5. Schedule pickup (optional)

- **International Shipment Workflow**
 1. Get quote with products array (for customs)
 2. Select rate (includes import_duty_amount)
 3. Create shipment with customs_payment_payer and shipment_purpose
 4. Provide detailed products information
 5. Generate label

- **Multi-Package Workflow**
 1. Quote with parcels array
 2. Each parcel: weight, length, width, height, quantity
 3. Select rate
 4. Create shipment

### references/examples.md
- Example: Quote for glamping tent shipment (CDMX to Qatar)
- Example: Create domestic shipment with Carta Porte
- Example: Track multiple shipments
- Example: Cancel label request
- Example: Parse spreadsheet with multiple shipments

### references/zoho-bigin-integration.md
- Zoho Bigin API authentication
- Update deal with tracking number
- Add shipping status to notes
- Search deals by reference number
- Error handling and retry logic

### references/email-templates.md
- New shipment confirmation email
- Label delivery email with tracking info
- Status update email (picked up, in transit, delivered)
- Exception notification email

## Nomadixgear-Specific Considerations

### Product: Glamping Tents
- **Octagome** - 8-sided glamping tent

### Typical Shipments
- Origin: Mexico City (or other Mexican location)
- Destinations: International (Qatar, etc.)
- Parcel characteristics: Large, heavy (tents + accessories)
- Carta Porte codes needed for domestic

### Typical Workflow
1. **Lead from Zoho Bigin** (via Google Ads)
2. **Upload to spreadsheet** with shipment details and insurance values
3. **Parse spreadsheet** → Extract shipment data
4. **Get quote** → Call Skydropx with insurance values
5. **Present options** → Show rates to customer
6. **Customer chooses** → Select preferred rate/carrier
7. **Create shipment** → Generate label
8. **Update Zoho Bigin** → Add tracking number and status
9. **Email customer** → Send label PDF + tracking info
10. **Track shipment** → Monitor status and update CRM

## Spreadsheet Structure Mapping
**Complex relational structure with 4 tables:**

### 1. Shipment Details Table
→ Shipment object in Skydropx API
Columns:
- Shipment ID / Reference (key field)
- Order ID
- Domestic vs International flag
- Insurance total value, Insurance per box, Carrier preferences (optional)
- Carta Porte codes (domestic)
- Shipment purpose (international)
- Customs payment payer (international)

### 2. Boxes Table
→ parcels array in Skydropx API
- Shipment ID / Reference (foreign key)
- Box type ID, Length (CM), Width (CM), Height (CM), Weight (KG), Quantity per type
- Package type code (Carta Porte)

### 3. Items Table (International Shipments)
→ products array in Skydropx API
- Product name (e.g., "Octagome glamping tent")
- SKU
- Quantity
- Unit price / Value
- Total weight per item
- HS Code (for customs)

### 4. Shipping Address Table
→ address_to object in Skydropx API
- Recipient name, Company name, Street address 1, City, State / Province
- Postal code / Zip
- Country (ISO alpha-2), Phone number, Email address, Reference (delivery instructions)

### Join Logic
parse_spreadsheet.py will:
1. Load all 4 tables
2. Use shipment_id to join:
 - shipment ↔ boxes (one-to-many)
 - shipment ↔ items (one-to-many, international only)
 - shipment ↔ address (one-to-one)
3. Build Skydropx API payload:
 {
 "address_from": {...}, // Default from Nomadixgear warehouse
 "address_to": {...}, // From address table
 "parcels": [...], // From boxes table (grouped by type)
 "products": [...], // From items table (international only)
 "consignment_note_class_code": "...", // Domestic only
 "package_type": "...", // Carta Porte packaging code
 }

## Implementation Phases

### Phase 1: Core Functionality
- Authentication (OAuth 2.0)
- Quotations with insurance values
- Basic shipment creation
- Label generation

### Phase 2: Spreadsheet Integration
- Read complex spreadsheet with 4 tables (shipment, boxes, items, address)
- Join tables using reference/shipment_id keys
- Map to Skydropx API structure (address_from/to, parcels array, products array)
- Handle domestic vs International differences (Carta Porte vs products array)

### Phase 3: Client Communication
- Present rate options to client
- Generate label PDF
- Email client with label + tracking info

### Phase 4: Zoho Bigin Integration
- Connect to Zoho Bigin API
- Update deals with tracking numbers
- Update shipment status
- Sync shipment status from Skydropx to Bigin

### Phase 5: Advanced Features
- Multi-package support
- Carta Porte integration (SAT codes)
- Cancel requests, Tracking updates, Bulk operations

## Next Steps
1. **Get API credentials** from Skydropx:
 - Contact: hola@skydropx.com
 - Or sign up at: https://pro.skydropx.com/users/sign_up

2. **Test in demo environment**:
 - Demo URL: https://api-demo.skydropx.com/
 - Test quote, create shipment, generate label
 - Verify Carta Porte codes work correctly

3. **Create skill structure** using skill-creator:
 ```bash
 scripts/init_skill.py skydropx --path skills/public --resources references

4. **Implement SKILL.md** with content plan above

5. **Create reference files** with API documentation and examples

6. **Package skill** and test with real shipment scenarios

## Questions Answered
1. **API credentials**: User has account, needs to get from pro.skydropx.com > Conexiones > API
2. **API choice**: Pro API (OAuth 2.0) confirmed
3. **Parcel dimensions**: Available in spreadsheet (will analyze when provided)
4. **Carrier preferences**: None specified (show all options to client)
5. **Zoho integration**: Yes - critical requirement
6. **Email clients**: Yes - send label PDF + tracking info

## Outstanding Questions
1. **Spreadsheet column headers** - Need column names for each table:
 - Shipment Details table columns?
 - Boxes table columns?
 - Shipping Address table columns?
2. **Table relationship** - How do tables connect? (shipment_id, reference number, etc.)
3. **Zoho Bigin API** - Do you have Bigin API credentials (client_id, client_secret)?
4. **Insurance type** - Is "value per box" for declaring shipment value OR purchasing extra insurance?
5. **Default warehouse address** - What's the default "address_from" for all shipments?

## Credentials Received
- **Client ID**: gV6SgcYNlw8HCQCTLIi0miztKphTAZJUn6-pFPodbBM
- **Client Secret**: IyVqKfD2VKfLX72oSbv2TL1ZwPnHMhaNz3YD8mbUGV4

**Next Step:** Get spreadsheet column headers to start building skill

## Updated Workflow
1. **Read spreadsheet** → Extract shipment details
2. **Get quote** → Call Skydropx with insurance values
3. **Present options** → Show all rates to client
4. **Client chooses** → Select rate
5. **Create shipment** → Generate label
6. **Update Zoho Bigin** → Add tracking, status
7. **Email client** → Send label PDF + tracking info

## Resources
- **API Docs**: https://docs.skydropx.com/
- **Pro API Docs**: https://pro.skydropx.com/es-MX/api-docs
- **Support**: hola@skydropx.com
- **SAT Codes**: https://help.skydropx.com/subcategorias-cda/api