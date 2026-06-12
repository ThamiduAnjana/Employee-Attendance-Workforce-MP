# GRN Product Page – Universal POS Specification

## 1. Purpose
The GRN (Goods Received Note) Product Page is used to record products received from suppliers into inventory.  
It must support multiple industries (Retail, Pharmacy, Hardware, Restaurant, Spare Parts, Wholesale, Electronics) using a universal schema with dynamic field toggling.

---

## 2. Page Layout Structure

### 2.1 Header Section (GRN Metadata)

Fields:
- GRN Number (auto-generated, read-only)
- GRN Date & Time (default = now)
- Purchase Order Reference (optional, searchable)
- Supplier Invoice Number
- Supplier Invoice Date
- Supplier (search/select)
- Warehouse / Location (single or multiple)
- Received By (current user)
- GRN Status: Draft | Submitted | Approved | Cancelled
- Remarks / Notes (textarea)

Actions:
- Save Draft
- Submit GRN
- Approve GRN (role-based)
- Cancel GRN
- Print / Export PDF

---

## 3. Supplier Information Panel

Fields:
- Supplier Name
- Supplier Code
- Contact Number
- Payment Terms (Cash / Credit / Days)
- Upload Supplier Invoice (PDF/Image)
- Upload Delivery Note (optional)

---

## 4. Product Entry Table (Main Section)

Each row represents one received product batch.

### 4.1 Product Identification
- Product Search (Name / Barcode / SKU)
- Product Code (read-only)
- Product Type: Single | Variable | Combo | Serialized
- Industry Type (config-driven)

---

### 4.2 Quantity & UOM
- Ordered Quantity (if PO linked)
- Received Quantity (mandatory)
- Free Quantity (optional)
- Base UOM (pcs, kg, liter, meter)
- Alternative UOM (box, pack, roll)
- Conversion Factor (auto-calculated)

Example:
1 Box = 12 pcs  
1 Meter = 100 cm  

---

### 4.3 Batch / Lot / Expiry (Conditional)

Displayed when product.batch_enabled = true or industry requires it.

Fields:
- Batch Number
- Lot Number
- Manufacture Date
- Expiry Date (mandatory for pharmacy & food)
- Serial Numbers (for electronics)
- Quality Status: Pass | Fail | Hold

---

### 4.4 Cost & Pricing

Fields:
- Purchase Cost (per base unit)
- Discount (% or value)
- Tax (VAT / GST / NBT)
- Landed Cost (auto calculated)

Pricing Strategies:
- Retail Price
- Wholesale Price
- Distributor Price
- MRP
- Special Price
- Cost + Margin %

---

### 4.5 Storage & Location
- Warehouse
- Rack / Shelf / Bin
- Zone (Normal / Cold / Hazard)
- Split Quantity by Location (optional)

Example:
20 pcs → Warehouse A  
10 pcs → Warehouse B  

---

## 5. Totals & Summary Panel

Auto-calculated:
- Sub Total
- Discount Total
- Tax Total
- Freight / Transport Charges
- Other Charges
- Grand Total
- Total Quantity
- Total Line Items

---

## 6. Quality Control (Optional Section)

Fields:
- Inspected By
- Inspection Date
- Damage Quantity
- Rejected Quantity
- Rejection Reason
- Return to Supplier Flag

---

## 7. Packaging & Logistics (Optional)

Fields:
- Package Type (Carton / Pallet / Box)
- Number of Packages
- Gross Weight
- Volume (CBM)

---

## 8. Attachments

- Supplier Invoice (PDF/Image)
- Delivery Note
- Product Photos (damaged goods)
- Certificates (pharmacy/food)

---

## 9. Stock Impact Preview

Before submission show:
- Current Stock
- Incoming Stock
- Final Stock After GRN

---

## 10. Validation Rules

- Received Qty > 0
- Cost must be > 0
- Warehouse required
- Batch & Expiry mandatory for batch-enabled products
- Expiry Date must be future date (pharmacy/food)
- Qty cannot exceed PO Qty (if PO linked)
- Serial numbers must be unique

---

## 11. Role Permissions

Roles:
- Create GRN
- Edit Draft GRN
- Approve GRN
- Cancel GRN
- View Only

---

## 12. Industry-Specific Field Toggles

| Industry | Required Fields |
|----------|----------------|
| Pharmacy | Batch No, Expiry Date, MRP, Drug Code |
| Hardware | Length, Fraction, Weight |
| Restaurant | Expiry Date, Storage Temperature |
| Spare Parts | Serial No, Vehicle Model |
| Electronics | IMEI / Serial No |
| Textile | Color, Size, Roll Length |
| Wholesale | Multi price tiers |

Fields appear dynamically based on product.industry_type and configuration.

---

## 13. Workflow

1. Create GRN (Draft)
2. Add products
3. Validate quantities & batch data
4. Submit GRN
5. Approve GRN
6. Stock Ledger Update
7. Generate GRN PDF

---

## 14. Database Entities (Logical)

- grn_header
- grn_items
- grn_batches
- stock_ledger
- warehouse_stock
- price_history
- supplier_documents

---

## 15. API Payload Structure (Example)

```json
{
  "grn_header": {
    "supplier_id": 1,
    "warehouse_id": 2,
    "invoice_no": "INV-123",
    "invoice_date": "2026-02-13",
    "remarks": "Stock received"
  },
  "items": [
    {
      "product_id": 10,
      "qty": 20,
      "uom": "pcs",
      "batch_no": "B001",
      "expiry_date": "2027-01-01",
      "purchase_cost": 50,
      "retail_price": 70,
      "warehouse_split": [
        {"warehouse_id":1,"qty":10},
        {"warehouse_id":2,"qty":10}
      ]
    }
  ]
}
