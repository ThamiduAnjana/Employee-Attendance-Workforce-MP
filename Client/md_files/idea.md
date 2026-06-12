<!-- Product Line Template -->
  <template id="productLineTemplate">
    <div class="product-line">
      <!-- Header Section -->
      <div class="product-line-header">
        <div class="line-number">1</div>
        <div class="product-search-section">
          <div style="flex: 1;">
            <div class="input-group-custom">
              <input 
                type="text" 
                class="form-control-custom product-name" 
                placeholder="Search product by name, barcode, or SKU" 
                readonly
              />
              <button class="btn-custom btn-outline-custom btn-icon" data-bs-toggle="modal" data-bs-target="#productSearchModal" title="Search Product">
                <i class="ti ti-search"></i>
              </button>
            </div>
            <div class="d-flex gap-2 mt-2">
              <span class="product-info-badge product-code-badge" style="display: none;">
                <strong>Code:</strong> <span class="product-code"></span>
              </span>
              <span class="product-info-badge product-sku-badge" style="display: none;">
                <strong>SKU:</strong> <span class="product-sku"></span>
              </span>
            </div>
          </div>
        </div>
        <button class="btn-custom btn-danger-custom btn-icon" onclick="removeLine(this)" title="Remove Product">
          <i class="ti ti-trash"></i>
        </button>
      </div>

      <!-- Basic Information Section -->
      <div class="field-section">
        <div class="section-label">
          <i class="ti ti-info-circle"></i>
          Basic Information
        </div>
        <div class="field-grid field-grid-4">
          <div class="field-wrapper">
            <label class="field-label">Product Type</label>
            <select class="form-select-custom product-type">
              <option value="Goods">Goods</option>
              <option value="Service">Service</option>
              <option value="Asset">Asset</option>
            </select>
          </div>
          <div class="field-wrapper">
            <label class="field-label">Industry</label>
            <select class="form-select-custom industry-type">
              <option value="General">General</option>
              <option value="Pharma">Pharma</option>
              <option value="FMCG">FMCG</option>
              <option value="Electronics">Electronics</option>
            </select>
          </div>
          <div class="field-wrapper">
            <label class="field-label">Warehouse</label>
            <input type="text" class="form-control-custom warehouse-name" placeholder="Select warehouse" />
          </div>
          <div class="field-wrapper">
            <label class="field-label">Zone</label>
            <select class="form-select-custom zone">
              <option value="">Select Zone</option>
              <option value="A">Zone A</option>
              <option value="B">Zone B</option>
              <option value="C">Zone C</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Quantity Section -->
      <div class="field-section">
        <div class="section-label">
          <i class="ti ti-package"></i>
          Quantity Details
        </div>
        <div class="field-grid field-grid-5">
          <div class="field-wrapper">
            <label class="field-label required">Quantity Ordered</label>
            <input type="number" class="form-control-custom text-end qty-ordered" min="0" step="1" value="0" />
          </div>
          <div class="field-wrapper">
            <label class="field-label required">Quantity Received</label>
            <input type="number" class="form-control-custom text-end qty-received" min="0" step="1" value="0" />
          </div>
          <div class="field-wrapper">
            <label class="field-label">Free Quantity</label>
            <input type="number" class="form-control-custom text-end free-qty" min="0" step="1" value="0" />
          </div>
          <div class="field-wrapper">
            <label class="field-label">Base UOM</label>
            <select class="form-select-custom base-uom">
              <option value="PCS">PCS</option>
              <option value="KG">KG</option>
              <option value="LITER">LITER</option>
              <option value="BOX">BOX</option>
            </select>
          </div>
          <div class="field-wrapper">
            <label class="field-label">Alt UOM</label>
            <input type="text" class="form-control-custom alt-uom" placeholder="e.g., BOX" />
          </div>
        </div>
      </div>

      <!-- Pricing Section -->
      <div class="field-section">
        <div class="section-label">
          <i class="ti ti-currency-dollar"></i>
          Pricing & Margin
        </div>
        <div class="field-grid field-grid-5">
          <div class="field-wrapper">
            <label class="field-label required">Purchase Cost</label>
            <input type="number" class="form-control-custom text-end purchase-cost" min="0" step="0.01" value="0" onchange="calculateValues(this)" />
          </div>
          <div class="field-wrapper">
            <label class="field-label">Discount %</label>
            <input type="number" class="form-control-custom text-end discount-pct" min="0" max="100" step="0.01" value="0" onchange="calculateValues(this)" />
          </div>
          <div class="field-wrapper">
            <label class="field-label">Tax %</label>
            <input type="number" class="form-control-custom text-end tax" min="0" step="0.01" value="0" onchange="calculateValues(this)" />
          </div>
          <div class="field-wrapper">
            <label class="field-label required">MRP</label>
            <input type="number" class="form-control-custom text-end mrp" min="0" step="0.01" value="0" onchange="checkMrpWarning(this)" />
          </div>
          <div class="field-wrapper">
            <label class="field-label">Margin %</label>
            <input type="number" class="form-control-custom text-end margin-percent" min="0" step="0.01" value="0" onchange="calculateValues(this)" />
          </div>
        </div>
        
        <!-- Calculated Field -->
        <div class="mt-3">
          <div class="calculated-field">
            <div class="calculated-label">Landed Cost</div>
            <div class="calculated-value landed-cost">₹0.00</div>
          </div>
        </div>

        <!-- MRP Warning -->
        <div class="warning-banner mrp-warning" style="display: none;">
          <i class="ti ti-alert-triangle"></i>
          <span>Warning: MRP is less than Purchase Cost. Please verify pricing.</span>
        </div>
      </div>

      <!-- Batch & Expiry Section (Conditional) -->
      <div class="field-section batch-expiry-section" style="display: none;">
        <div class="section-label collapse-trigger" onclick="toggleSection(this)">
          <i class="ti ti-chevron-down"></i>
          <i class="ti ti-calendar"></i>
          Batch & Expiry Details
        </div>
        <div class="collapse-content">
          <div class="field-grid field-grid-5">
            <div class="field-wrapper">
              <label class="field-label">Batch Number</label>
              <input type="text" class="form-control-custom batch-no" placeholder="Batch #" />
            </div>
            <div class="field-wrapper">
              <label class="field-label">Lot Number</label>
              <input type="text" class="form-control-custom lot-no" placeholder="Lot #" />
            </div>
            <div class="field-wrapper">
              <label class="field-label">Manufacture Date</label>
              <input type="date" class="form-control-custom manufacture-date" />
            </div>
            <div class="field-wrapper">
              <label class="field-label">Expiry Date</label>
              <input type="date" class="form-control-custom expiry-date" />
            </div>
            <div class="field-wrapper">
              <label class="field-label">Quality Status</label>
              <select class="form-select-custom quality-status">
                <option value="Good">Good</option>
                <option value="Damaged">Damaged</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Serial Numbers Section (Conditional) -->
      <div class="field-section serial-numbers-section" style="display: none;">
        <div class="section-label">
          <i class="ti ti-barcode"></i>
          Serial Numbers
        </div>
        <div class="field-wrapper">
          <label class="field-label">Serial Numbers (comma-separated)</label>
          <textarea class="form-control-custom serial-numbers" rows="2" placeholder="SN001, SN002, SN003..."></textarea>
        </div>
      </div>

      <!-- Price Groups Section -->
      <div class="field-section">
        <div class="section-label collapse-trigger" onclick="toggleSection(this)">
          <i class="ti ti-chevron-down"></i>
          <i class="ti ti-tags"></i>
          Price Groups
        </div>
        <div class="collapse-content">
          <div class="price-groups-section">
            <div class="d-flex align-items-center gap-3 mb-3">
              <div class="field-wrapper" style="flex: 1; max-width: 200px;">
                <label class="field-label">Apply Margin %</label>
                <input type="number" class="form-control-custom text-end apply-margin-pct" min="0" step="0.01" placeholder="10" />
              </div>
              <button class="btn-custom btn-outline-custom mt-4" onclick="applyMarginToAll(this)">
                <i class="ti ti-calculator"></i>
                Apply to All Groups
              </button>
            </div>
            
            <div class="price-groups-container">
              <!-- Price groups will be added dynamically -->
              <div class="price-group-item">
                <span class="price-group-label">Wholesale</span>
                <input type="number" class="form-control-custom text-end price-group-input" min="0" step="0.01" placeholder="0.00" />
              </div>
              <div class="price-group-item">
                <span class="price-group-label">Retail</span>
                <input type="number" class="form-control-custom text-end price-group-input" min="0" step="0.01" placeholder="0.00" />
              </div>
              <div class="price-group-item">
                <span class="price-group-label">Distributor</span>
                <input type="number" class="form-control-custom text-end price-group-input" min="0" step="0.01" placeholder="0.00" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>