# Pricing Strategy Engine – Universal POS Specification

## 1. Purpose
The Pricing Strategy Engine defines how Cost and MRP (Selling Price) are calculated in the GRN (Goods Received Note) process.
Different companies use different pricing formulas. This module provides configurable pricing strategies that can be selected per company, per supplier, or per GRN.

---

## 2. Pricing Strategy Modes

Supported calculation modes:

1. Cost From MRP (Discount Based)
2. MRP From Cost (Margin Based)
3. Manual Pricing
4. Supplier Contract Pricing

Each strategy defines which fields are editable and which are auto-calculated.

---

## 3. Pricing Strategy Configuration (Master Data)

### 3.1 Pricing Strategy Entity

Fields:
- id
- company_id
- strategy_name
- pricing_mode (cost_from_mrp | mrp_from_cost | manual | supplier_contract)
- formula_type (A | B | custom)
- is_default (boolean)
- allow_override (boolean)
- status (active/inactive)
- created_by
- created_at

---

## 4. GRN Header Integration

GRN Header includes:
- pricing_strategy_id (foreign key)
- pricing_mode (derived from strategy)
- formula_description (read-only display)

Pricing Strategy can be:
- Default from company settings
- Selected per GRN (if allow_override = true)

---

## 5. Product Line Pricing Fields (Dynamic UI)

Displayed fields depend on pricing_mode.

### 5.1 Mode: Cost From MRP (Discount Based)

Editable:
- MRP
- Discount %

Auto-calculated:
- Cost

Formula Options:
- Formula A:  
  Cost = MRP - (MRP × Discount%)
- Formula B:  
  Cost = (MRP / (100 + Discount%)) × 100

Hidden:
- Margin %

---

### 5.2 Mode: MRP From Cost (Margin Based)

Editable:
- Cost
- Margin %

Auto-calculated:
- MRP

Formula:
MRP = Cost + (Cost × Margin%)

Hidden:
- Discount %

---

### 5.3 Mode: Manual Pricing

Editable:
- Cost
- MRP

No auto calculation.

Hidden:
- Discount %
- Margin %

---

### 5.4 Mode: Supplier Contract Pricing

Editable:
- Discount %
- Quantity

Auto-filled:
- Cost (from supplier contract)
- MRP (from product master)

Hidden:
- Margin %

---

## 6. UI Behavior Rules

- Pricing Mode selector visible in GRN Header
- Fields appear dynamically per row based on pricing_mode
- Auto-calculation occurs on field change (real-time)
- Calculated fields highlighted visually
- Tooltip shows formula description
- Warning if MRP < Cost
- Permission-based override for calculated fields

---

## 7. Validation Rules

- Cost must be >= 0
- MRP must be >= Cost
- Discount% between 0 and 100
- Margin% >= 0
- Strategy must be selected before product entry
- Supplier contract pricing requires supplier_id

---

## 8. Audit & Traceability

Each GRN line stores:
- pricing_strategy_id
- pricing_mode
- formula_type
- cost
- mrp
- discount_percent
- margin_percent
- calculated_by_system (boolean)
- overridden_by_user (boolean)

---

## 9. Workflow

1. Admin defines Pricing Strategies
2. Company selects default Pricing Strategy
3. GRN loads default strategy
4. User adds products
5. Cost/MRP auto-calculated per strategy
6. User may override if allowed
7. GRN saved with pricing metadata

---

## 10. Database Tables (Logical)

pricing_strategies
- id
- company_id
- name
- pricing_mode
- formula_type
- is_default
- allow_override
- status

grn_header
- id
- pricing_strategy_id

grn_items
- id
- product_id
- cost
- mrp
- discount_percent
- margin_percent
- pricing_mode
- formula_type

---

## 11. API Payload Example

```json
{
  "pricing_strategy_id": 2,
  "items": [
    {
      "product_id": 10,
      "pricing_mode": "cost_from_mrp",
      "formula_type": "A",
      "mrp": 1000,
      "discount_percent": 15,
      "cost": 850
    },
    {
      "product_id": 11,
      "pricing_mode": "mrp_from_cost",
      "margin_percent": 30,
      "cost": 600,
      "mrp": 780
    }
  ]
}
