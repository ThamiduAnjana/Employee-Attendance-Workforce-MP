# Universal POS Product UI/UX Specification

## Objective
Design a universal Product Add/Edit page for a POS system that supports:
- Pharmacy
- Grocery / Supermarket
- Restaurant
- Hardware
- Spare Parts
- Retail
- Wholesale

The UI must be dynamic and show/hide fields based on:
- Industry type
- Product type
- Feature flags

---

## 1. Page Layout

Use a TAB-based layout:

Tabs:
1. General Info
2. Pricing
3. Inventory
4. Units (UOM)
5. Variants
6. Combo / Recipe (BOM)
7. Tax & Discount
8. Batch & Serial
9. Locations
10. Images & Barcode

Top Section:
- Industry Selector (dropdown)
- Product Type Selector (dropdown)
- Feature Flags (checkboxes)

---

## 2. Industry Selector

Field:
- industry_type: dropdown
  - pharmacy
  - grocery
  - restaurant
  - hardware
  - spare_parts
  - retail
  - wholesale

When industry changes, dynamically show relevant fields.

---

## 3. Product Type Selector

Field:
- product_type: dropdown
  - single
  - variant
  - combo
  - service
  - manufactured

---

## 4. Feature Flags (checkboxes)

- is_stock_tracked
- is_batch_enabled
- is_serial_enabled
- is_recipe_enabled
- is_combo
- is_weight_based
- is_prescription_required
- is_warranty_enabled

These flags control visibility of tabs and fields.

---

## 5. TAB: General Info

Fields:
- Product Name (required)
- SKU (required, unique)
- Barcode
- Category
- Subcategory
- Brand
- Description (textarea)
- Status (active/inactive)
- Product Image Upload

Industry-specific fields:

If industry = pharmacy:
- Generic Name
- Drug Type (OTC / Prescription)
- Salt Composition
- MRP
- Storage Condition
- Prescription Required (boolean)

If industry = restaurant:
- Kitchen Category
- Preparation Time (minutes)
- Is Allergen (checkbox)

If industry = hardware or spare_parts:
- Part Number
- Compatibility Info
- Warranty Period (months)

---

## 6. TAB: Pricing

Grid layout with add/remove rows:

Fields per row:
- UOM
- Location
- Price Type (cost, retail, wholesale, dealer, online, special)
- Min Qty
- Max Qty
- Price
- Start Date
- End Date

Allow multiple price rows.

Validation:
- Price must be > 0
- Min Qty <= Max Qty

---

## 7. TAB: Inventory

Fields:
- Track Stock (boolean)
- Opening Stock
- Min Stock Level
- Max Stock Level
- Reorder Level
- Negative Stock Allowed (boolean)
- Stock Valuation Method (FIFO / AVG)

Hidden if:
- product_type = service

---

## 8. TAB: Units (UOM)

Fields:
- Base Unit (dropdown)
- UOM Grid:
  - Unit Name
  - Conversion Factor
  - Allow Sale (checkbox)
  - Allow Purchase (checkbox)
  - Precision (decimal)

Example:
- kg = 1
- pack = 0.5

---

## 9. TAB: Variants (if product_type = variant)

Attribute Builder:
- Attribute Name (Size, Color, Model)
- Attribute Values (comma separated)

Auto-generate variant rows:
- Variant Name
- SKU
- Barcode
- Price
- Image upload
- Status

---

## 10. TAB: Combo / Recipe (BOM)

If product_type = combo:
Fields:
- Child Product
- Quantity
- Deduct Stock checkbox

If product_type = manufactured:
Fields:
- Raw Material
- Quantity
- UOM
- Wastage %

---

## 11. TAB: Tax & Discount

Fields:
- Tax Group
- Tax Type (inclusive/exclusive)
- Default Discount %
- Max Discount Allowed %
- Discount Permission Role

---

## 12. TAB: Batch & Serial

If is_batch_enabled = true:
Batch Grid:
- Batch No
- Lot No
- MFG Date
- Expiry Date
- Quantity
- Cost Price
- Location
- Status (active/expired/blocked)

Validation:
- Expiry Date > MFG Date

If is_serial_enabled = true:
Serial Grid:
- Serial No / IMEI
- Warranty End Date
- Status (available/sold)

---

## 13. TAB: Locations

Grid:
- Location Name
- Opening Stock
- Rack / Bin No
- Reorder Level
- Location Price Override (optional)

---

## 14. TAB: Images & Barcode

Fields:
- Product Image Upload (multiple)
- Generate Barcode button
- Barcode Preview
- Print Label Template Selector

---

## 15. Dynamic UI Rules

If industry = pharmacy:
- Show Batch & Expiry fields
- Show Prescription fields
- Enable FEFO logic

If industry = restaurant:
- Show Recipe tab
- Hide Batch tab
- Hide Inventory for finished items

If industry = hardware or spare_parts:
- Show Serial & Warranty fields

If product_type = service:
- Hide Inventory, Batch, Serial, UOM

If product_type = combo:
- Show Combo tab

If product_type = manufactured:
- Show Recipe tab

---

## 16. Validation Rules

- Product Name required
- SKU required and unique
- Price > 0
- Conversion factor > 0
- Batch expiry > manufacture date
- Combo must have at least one child item
- Variant must have at least one attribute

---

## 17. UX Guidelines

- Use stepper or tab layout
- Use data tables for grids
- Use conditional rendering
- Show tooltips for complex fields
- Highlight required fields
- Inline validation messages

---

## 18. API Integration

Form submits one JSON payload:

Sections:
- product
- uoms
- prices
- variants
- batches
- serials
- combos
- bom
- locations
- images

---

## 19. Non-Functional Requirements

- Responsive UI (tablet POS compatible)
- Keyboard friendly (barcode scanner support)
- Fast load (<1s)
- Offline ready (optional)
- Role-based field edit permissions

---

## End of Specification


# Hardware Industry – Length & Fraction Handling Specification

## Objective
Design inventory, pricing, and POS UI logic for hardware products sold by:
- Length (meter, foot)
- Fractions (0.25, 1.5, 2.75)
- Full pieces (rods, rolls)
- Mixed sales (1 piece + 0.5 meter)

This spec integrates with the Universal Product UI/UX Specification.

---

## 1. Core Principle

All hardware products must store stock in a **Base Unit = smallest measurable unit**.

Examples:
- Steel rod → base_uom = meter
- Electrical wire → base_uom = meter
- PVC pipe → base_uom = foot or meter
- Fabric / timber → base_uom = meter

All other units convert into base unit using conversion factors.

---

## 2. Product Configuration Fields (Hardware Extension)

Add the following fields to Product Master:

- is_length_based (boolean)
- allow_fractional_qty (boolean)
- base_uom (required)
- precision (decimal places, e.g. 2 or 3)
- rounding_method (round / floor / ceil)

Example:
