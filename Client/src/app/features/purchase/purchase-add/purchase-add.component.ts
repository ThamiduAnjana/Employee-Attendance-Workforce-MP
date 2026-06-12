import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatSelectModule } from '@angular/material/select';
import { routes } from '../../../core/core.index';

/** GRN status per spec §2.1 */
export type GrnStatus = 'Draft' | 'Submitted' | 'Approved' | 'Cancelled';

/** Warehouse split for a line (spec §4.5) */
export interface WarehouseSplitRow {
  warehouseId: number;
  warehouseName: string;
  qty: number;
}

/** Price group definition (configurable – e.g. Retail, Wholesale, Cash, Card). */
export interface PriceGroup {
  id: string;
  name: string;
}

/** Pricing Strategy Engine – spec pricing-stategies.md */
export type PricingMode = 'cost_from_mrp' | 'mrp_from_cost' | 'manual' | 'supplier_contract';
export type FormulaType = 'A' | 'B' | 'custom';

export interface PricingStrategy {
  id: number;
  strategy_name: string;
  pricing_mode: PricingMode;
  formula_type: FormulaType;
  formula_description: string;
  allow_override: boolean;
  is_default?: boolean;
}

/** Industry-specific extras (spec §12) */
export interface IndustryExtras {
  drugCode?: string;           // Pharmacy
  length?: number;             // Hardware
  fraction?: string;          // Hardware
  weight?: number;            // Hardware
  storageTemperature?: string; // Restaurant
  vehicleModel?: string;      // Spare Parts
  color?: string;             // Textile
  size?: string;              // Textile
  rollLength?: number;        // Textile
}

/** One line item in the GRN – aligned with spec §4 and API §15 */
export interface GrnLine {
  productId?: number;
  productName: string;
  productCode: string;
  sku: string;
  productType: 'Single' | 'Variable' | 'Combo' | 'Serialized';
  industryType: string;
  qtyOrdered: number;
  qtyReceived: number;
  freeQty: number;
  baseUom: string;
  altUom: string;
  conversionFactor: number;
  batchNo: string;
  lotNo: string;
  manufactureDate: string;
  expiryDate: string;
  serialNumbers: string[];
  qualityStatus: 'Pass' | 'Fail' | 'Hold';
  purchaseCost: number;
  discountPct: number;
  discountValue: number;
  tax: number;
  landedCost: number;
  /** MRP (selling price) – used by Pricing Strategy Engine. */
  mrp: number;
  /** Margin % – used when pricing_mode is mrp_from_cost. */
  marginPercent: number;
  /** Pricing mode for this line (inherited from GRN strategy or overridden). */
  pricing_mode?: PricingMode;
  formula_type?: FormulaType;
  calculated_by_system?: boolean;
  overridden_by_user?: boolean;
  /** Price per price group (e.g. retail: 110, wholesale: 105, cash: 108, card: 112). */
  priceByGroup: Record<string, number>;
  warehouseId?: number;
  warehouseName: string;
  rack: string;
  zone: 'Normal' | 'Cold' | 'Hazard';
  warehouseSplit: WarehouseSplitRow[];
  batchEnabled: boolean;
  industryExtras: IndustryExtras;
  /** UI-only: margin % for "Apply to all groups" button. */
  applyMarginPct?: number;
}

/** Attachment category types */
export type AttachmentCategory = 'Damage' | 'Certificate' | 'Supplier Invoice' | 'Delivery Note' | 'Product Photo' | 'Other';

/** Product search result for GRN line selection */
export interface GrnProductSearchResult {
  id?: number;
  name: string;
  sku: string;
  productCode: string;
  category: string;
  hsCode: string;
  productType: string;
  industryType: string;
  batchEnabled: boolean;
}

@Component({
  selector: 'app-purchase-add',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    MatSelectModule,
  ],
  templateUrl: './purchase-add.component.html',
  styleUrl: './purchase-add.component.scss',
})
export class PurchaseAddComponent {
  routes = routes;

  // ─── Header Section (spec §2.1) ─────────────────────────────────────────
  grnNo = 'GRN-001';
  grnDateTime = this.formatDateTime(new Date());
  poReferences: string[] = [];
  supplierInvoiceNo = '';
  supplierInvoiceDate = '';
  supplierId: number | null = null;
  supplierName = '';
  branchId: number | null = null;
  branchName = '';
  warehouseIds: number[] = [];
  warehouseNames: string[] = [];
  receivedBy = 'Current User';
  grnStatus: GrnStatus = 'Draft';
  remarks = '';

  // ─── Pricing Strategy (pricing-stategies.md §4) ───────────────────────
  pricingStrategyId: number | null = null;
  selectedStrategy: PricingStrategy | null = null;
  /** Available strategies (from API later); default from company. */
  availableStrategies: PricingStrategy[] = [
    { id: 1, strategy_name: 'Cost from MRP (Discount)', pricing_mode: 'cost_from_mrp', formula_type: 'A', formula_description: 'Cost = MRP - (MRP × Discount%)', allow_override: true, is_default: true },
    { id: 2, strategy_name: 'Cost from MRP (Formula B)', pricing_mode: 'cost_from_mrp', formula_type: 'B', formula_description: 'Cost = (MRP / (100 + Discount%)) × 100', allow_override: true },
    { id: 3, strategy_name: 'MRP from Cost (Margin)', pricing_mode: 'mrp_from_cost', formula_type: 'A', formula_description: 'MRP = Cost + (Cost × Margin%)', allow_override: true },
    { id: 4, strategy_name: 'Manual Pricing', pricing_mode: 'manual', formula_type: 'A', formula_description: 'Cost and MRP entered manually', allow_override: true },
    { id: 5, strategy_name: 'Supplier Contract', pricing_mode: 'supplier_contract', formula_type: 'A', formula_description: 'Cost/MRP from contract; edit Discount % and Qty', allow_override: false },
  ];

  /** Main reactive form */
  grnForm!: FormGroup;

  constructor(private fb: FormBuilder) {
    const defaultStrategy = this.availableStrategies.find((s) => s.is_default) ?? this.availableStrategies[0];
    if (defaultStrategy) {
      this.pricingStrategyId = defaultStrategy.id;
      this.selectedStrategy = defaultStrategy;
    }
    this.buildForm();
  }

  private buildForm(): void {
    this.grnForm = this.fb.group({
      grnNo: ['GRN-001'],
      grnDateTime: [this.formatDateTime(new Date())],
      poReferences: [[] as string[]],
      supplierInvoiceNo: [''],
      supplierInvoiceDate: [''],
      supplierName: [''],
      branchName: [''],
      warehouseNames: [[] as string[]],
      receivedBy: ['Current User'],
      grnStatus: ['Draft' as GrnStatus],
      remarks: [''],
      supplierCode: [''],
      supplierContact: [''],
      paymentTerms: ['Credit' as 'Cash' | 'Credit' | 'Days'],
      paymentTermsDays: [0],
      attachments: this.fb.array([this.createAttachmentGroup()]),
      freightCharges: [0],
      otherCharges: [0],
      inspectedBy: [''],
      inspectionDate: [''],
      damageQuantity: [0],
      rejectedQuantity: [0],
      rejectionReason: [''],
      returnToSupplier: [false],
      packageType: ['Carton' as 'Carton' | 'Pallet' | 'Box'],
      numPackages: [0],
      grossWeight: [0],
      volumeCbm: [0],
    });
    this.syncFormToModel();
  }

  private createAttachmentGroup(): FormGroup {
    return this.fb.group({
      category: ['Damage' as AttachmentCategory],
      file: [null as File | null],
      fileName: [''], // display only
      notes: [''],
    });
  }

  get attachments(): FormArray {
    return this.grnForm.get('attachments') as FormArray;
  }

  addAttachment(): void {
    this.attachments.push(this.createAttachmentGroup());
  }

  removeAttachment(index: number): void {
    this.attachments.removeAt(index);
    if (this.attachments.length === 0) this.attachments.push(this.createAttachmentGroup());
  }

  onAttachmentFileChange(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    const group = this.attachments.at(index) as FormGroup;
    group.patchValue({ file, fileName: file?.name ?? '' });
  }

  /** Sync form values to component model for computed properties (grnLines, etc.) */
  private syncFormToModel(): void {
    const apply = (v: Record<string, unknown>): void => {
      if (!v) return;
      this.grnNo = (v['grnNo'] as string) ?? this.grnNo;
      this.grnDateTime = (v['grnDateTime'] as string) ?? this.grnDateTime;
      this.poReferences = (v['poReferences'] as string[]) ?? this.poReferences;
      this.supplierInvoiceNo = (v['supplierInvoiceNo'] as string) ?? this.supplierInvoiceNo;
      this.supplierInvoiceDate = (v['supplierInvoiceDate'] as string) ?? this.supplierInvoiceDate;
      this.supplierName = (v['supplierName'] as string) ?? this.supplierName;
      const wh = (v['warehouseNames'] as string[]) ?? this.warehouseNames;
      this.warehouseNames = Array.isArray(wh) ? wh.filter((w) => w) : this.warehouseNames;
      this.receivedBy = (v['receivedBy'] as string) ?? this.receivedBy;
      this.grnStatus = (v['grnStatus'] as GrnStatus) ?? this.grnStatus;
      this.remarks = (v['remarks'] as string) ?? this.remarks;
      this.supplierCode = (v['supplierCode'] as string) ?? this.supplierCode;
      this.supplierContact = (v['supplierContact'] as string) ?? this.supplierContact;
      this.paymentTerms = (v['paymentTerms'] as 'Cash' | 'Credit' | 'Days') ?? this.paymentTerms;
      this.paymentTermsDays = (v['paymentTermsDays'] as number) ?? this.paymentTermsDays;
      this.freightCharges = (v['freightCharges'] as number) ?? this.freightCharges;
      this.otherCharges = (v['otherCharges'] as number) ?? this.otherCharges;
      this.inspectedBy = (v['inspectedBy'] as string) ?? this.inspectedBy;
      this.inspectionDate = (v['inspectionDate'] as string) ?? this.inspectionDate;
      this.damageQuantity = (v['damageQuantity'] as number) ?? this.damageQuantity;
      this.rejectedQuantity = (v['rejectedQuantity'] as number) ?? this.rejectedQuantity;
      this.rejectionReason = (v['rejectionReason'] as string) ?? this.rejectionReason;
      this.returnToSupplier = (v['returnToSupplier'] as boolean) ?? this.returnToSupplier;
      this.packageType = (v['packageType'] as 'Carton' | 'Pallet' | 'Box') ?? this.packageType;
      this.numPackages = (v['numPackages'] as number) ?? this.numPackages;
      this.grossWeight = (v['grossWeight'] as number) ?? this.grossWeight;
      this.volumeCbm = (v['volumeCbm'] as number) ?? this.volumeCbm;
      this.branchName = (v['branchName'] as string) ?? this.branchName;
    };
    apply(this.grnForm.getRawValue());
    this.grnForm.valueChanges.subscribe((v) => apply(v as Record<string, unknown>));
  }

  // ─── Supplier Information Panel (spec §3) ──────────────────────────────
  supplierCode = '';
  supplierContact = '';
  paymentTerms: 'Cash' | 'Credit' | 'Days' = 'Credit';
  paymentTermsDays = 0;
  /** Attachment categories for dropdown */
  attachmentCategoryOptions: AttachmentCategory[] = ['Damage', 'Certificate', 'Supplier Invoice', 'Delivery Note', 'Product Photo', 'Other'];

  // ─── Line items (spec §4) ──────────────────────────────────────────────
  grnLines: GrnLine[] = [this.createEmptyLine()];

  // ─── Totals & Summary (spec §5) ────────────────────────────────────────
  freightCharges = 0;
  otherCharges = 0;

  // ─── Quality Control (spec §6) ─────────────────────────────────────────
  inspectedBy = '';
  inspectionDate = '';
  damageQuantity = 0;
  rejectedQuantity = 0;
  rejectionReason = '';
  returnToSupplier = false;

  // ─── Packaging & Logistics (spec §7) ────────────────────────────────────
  packageType: 'Carton' | 'Pallet' | 'Box' = 'Carton';
  numPackages = 0;
  grossWeight = 0;
  volumeCbm = 0;

  // ─── Product search modal ──────────────────────────────────────────────
  selectedLineIndex: number | null = null;
  grnProductSearchQuery = { name: '', sku: '', category: '', hsCode: '' };
  grnProductSearchResults: GrnProductSearchResult[] = [];

  // ─── Collapsible sections per line (card layout) ────────────────────────
  lineSectionExpanded: Record<number, Record<string, boolean>> = {};

  toggleLineSection(lineIndex: number, section: string): void {
    if (!this.lineSectionExpanded[lineIndex]) this.lineSectionExpanded[lineIndex] = {};
    this.lineSectionExpanded[lineIndex][section] = !this.lineSectionExpanded[lineIndex][section];
  }

  isLineSectionExpanded(lineIndex: number, section: string): boolean {
    return this.lineSectionExpanded[lineIndex]?.[section] ?? (section === 'priceGroups' || section === 'warehouseSplit' ? false : true);
  }

  /** Get industry extra value (spec §12) */
  getIndustryExtra(line: GrnLine, key: keyof IndustryExtras): string | number | undefined {
    return line.industryExtras?.[key];
  }

  /** Set industry extra value */
  setIndustryExtra(line: GrnLine, key: keyof IndustryExtras, value: string | number | undefined | null): void {
    if (!line.industryExtras) line.industryExtras = {};
    if (value === undefined || value === null || value === '' || (typeof value === 'number' && isNaN(value))) {
      delete line.industryExtras[key];
    } else {
      (line.industryExtras as Record<string, unknown>)[key] = value;
    }
  }

  /** Show industry-specific fields per spec §12 */
  showPharmacyFields(line: GrnLine): boolean { return line.industryType === 'Pharmacy'; }
  showHardwareFields(line: GrnLine): boolean { return line.industryType === 'Hardware'; }
  showRestaurantFields(line: GrnLine): boolean { return line.industryType === 'Restaurant'; }
  showSparePartsFields(line: GrnLine): boolean { return line.industryType === 'Spare Parts'; }
  showTextileFields(line: GrnLine): boolean { return line.industryType === 'Textile'; }

  /** Warehouse split: add row */
  addWarehouseSplitRow(line: GrnLine): void {
    if (!line.warehouseSplit) line.warehouseSplit = [];
    const nextId = Math.max(0, ...line.warehouseSplit.map((r) => r.warehouseId)) + 1;
    line.warehouseSplit.push({ warehouseId: nextId, warehouseName: '', qty: 0 });
  }

  /** Warehouse split: remove row */
  removeWarehouseSplitRow(line: GrnLine, index: number): void {
    line.warehouseSplit?.splice(index, 1);
  }

  /** Warehouse split: total must match qty received (validation hint) */
  getWarehouseSplitTotal(line: GrnLine): number {
    return (line.warehouseSplit ?? []).reduce((s, r) => s + (r.qty ?? 0), 0);
  }

  /** Whether any line has product details for stock preview */
  hasProductsWithDetails(): boolean {
    return this.grnLines.some((line) => !!(line.productName || line.productCode));
  }

  /** Stock impact preview (mock – API will provide real data) */
  getStockImpactForLine(line: GrnLine): { current: number; incoming: number; final: number } {
    const incoming = line.qtyReceived ?? 0;
    const current = line.productId ? 0 : 0; // TODO: from API
    return { current, incoming, final: current + incoming };
  }

  // ─── Options (static / config-driven) ────────────────────────────────────
  branchOptions = ['Branch 1', 'Branch 2', 'Branch 3'];
  warehouseOptions = ['WH-01', 'WH-02', 'WH-03'];
  receivedByOptions = ['Current User', 'Admin User', 'Store Manager', 'Warehouse Staff'];
  supplierOptions = ['Electro Mart', 'Tech Supplies Co', 'Global Wholesale', 'Metro Distributors', 'Prime Vendors'];
  supplierSearchQuery = '';
  poReferenceOptions = ['PO-2024-001', 'PO-2024-002', 'PO-2024-003', 'PO-2024-004', 'PO-2023-012'];
  uomOptions = ['pcs', 'kg', 'liter', 'meter', 'box', 'pack', 'roll'];
  zoneOptions: GrnLine['zone'][] = ['Normal', 'Cold', 'Hazard'];
  productTypeOptions: GrnLine['productType'][] = ['Single', 'Variable', 'Combo', 'Serialized'];
  industryOptions = ['Retail', 'Pharmacy', 'Hardware', 'Restaurant', 'Spare Parts', 'Wholesale', 'Electronics', 'Textile'];
  qualityStatusOptions: GrnLine['qualityStatus'][] = ['Pass', 'Fail', 'Hold'];

  /** Price groups – define prices per group (e.g. cost 100 → Retail 110, Wholesale 105, Cash 108, Card 112). Configurable from settings later. */
  priceGroups: PriceGroup[] = [
    { id: 'retail', name: 'Retail' },
    { id: 'wholesale', name: 'Wholesale' },
    { id: 'cash', name: 'Cash' },
    { id: 'card', name: 'Card' },
    { id: 'mrp', name: 'MRP' },
    { id: 'special', name: 'Special' },
  ];

  private formatDateTime(d: Date): string {
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  createEmptyLine(): GrnLine {
    return {
      productName: '',
      productCode: '',
      sku: '',
      productType: 'Single',
      industryType: 'Retail',
      qtyOrdered: 0,
      qtyReceived: 0,
      freeQty: 0,
      baseUom: 'pcs',
      altUom: '',
      conversionFactor: 1,
      batchNo: '',
      lotNo: '',
      manufactureDate: '',
      expiryDate: '',
      serialNumbers: [],
      qualityStatus: 'Pass',
      purchaseCost: 0,
      discountPct: 0,
      discountValue: 0,
      tax: 0,
      landedCost: 0,
      mrp: 0,
      marginPercent: 0,
      priceByGroup: {},
      warehouseName: '',
      rack: '',
      zone: 'Normal',
      warehouseSplit: [],
      batchEnabled: false,
      industryExtras: {} as IndustryExtras,
    };
  }

  addLine(): void {
    this.grnLines.push(this.createEmptyLine());
  }

  removeLine(index: number): void {
    this.grnLines.splice(index, 1);
    if (this.grnLines.length === 0) this.grnLines.push(this.createEmptyLine());
  }

  getLineSubTotal(line: GrnLine): number {
    const qty = line.qtyReceived ?? 0;
    const cost = line.purchaseCost ?? 0;
    return Math.round(qty * cost * 100) / 100;
  }

  getLineDiscount(line: GrnLine): number {
    const sub = this.getLineSubTotal(line);
    const pct = (line.discountPct ?? 0) / 100;
    const val = line.discountValue ?? 0;
    return Math.round((sub * pct + val) * 100) / 100;
  }

  getLineTax(line: GrnLine): number {
    return line.tax ?? 0;
  }

  getLineLandedCost(line: GrnLine): number {
    const sub = this.getLineSubTotal(line);
    const disc = this.getLineDiscount(line);
    const tax = this.getLineTax(line);
    return Math.round((sub - disc + tax) * 100) / 100;
  }

  get subTotal(): number {
    return this.grnLines.reduce((s, l) => s + this.getLineSubTotal(l), 0);
  }

  get discountTotal(): number {
    return this.grnLines.reduce((s, l) => s + this.getLineDiscount(l), 0);
  }

  get taxTotal(): number {
    return this.grnLines.reduce((s, l) => s + this.getLineTax(l), 0);
  }

  get grandTotal(): number {
    return Math.round((this.subTotal - this.discountTotal + this.taxTotal + this.freightCharges + this.otherCharges) * 100) / 100;
  }

  get totalQuantity(): number {
    return this.grnLines.reduce((s, l) => s + (l.qtyReceived ?? 0), 0);
  }

  get totalLineItems(): number {
    return this.grnLines.length;
  }

  // ─── Pricing Strategy Engine (pricing-stategies.md) ─────────────────────
  get grnPricingMode(): PricingMode | null {
    return this.selectedStrategy?.pricing_mode ?? null;
  }

  get formulaDescription(): string {
    return this.selectedStrategy?.formula_description ?? '—';
  }

  onPricingStrategyChange(id: number | null): void {
    this.pricingStrategyId = id;
    this.selectedStrategy = this.availableStrategies.find((s) => s.id === id) ?? null;
  }

  getLinePricingMode(line: GrnLine): PricingMode | null {
    return (line.pricing_mode ?? this.selectedStrategy?.pricing_mode) ?? null;
  }

  /** Cost From MRP: compute cost from MRP and Discount %. */
  recalcCostFromMrp(line: GrnLine): void {
    const mode = this.getLinePricingMode(line);
    if (mode !== 'cost_from_mrp') return;
    const mrp = line.mrp ?? 0;
    const disc = (line.discountPct ?? 0) / 100;
    const formula = this.selectedStrategy?.formula_type ?? 'A';
    if (formula === 'A') {
      line.purchaseCost = Math.round((mrp - mrp * disc) * 100) / 100;
    } else {
      line.purchaseCost = Math.round((mrp / (1 + disc)) * 100) / 100;
    }
    line.calculated_by_system = true;
  }

  /** MRP From Cost: compute MRP from Cost and Margin %. */
  recalcMrpFromCost(line: GrnLine): void {
    if (this.getLinePricingMode(line) !== 'mrp_from_cost') return;
    const cost = line.purchaseCost ?? 0;
    const margin = (line.marginPercent ?? 0) / 100;
    line.mrp = Math.round(cost * (1 + margin) * 100) / 100;
    line.calculated_by_system = true;
  }

  onLineMrpChange(line: GrnLine): void {
    this.recalcCostFromMrp(line);
  }

  onLineDiscountPctChange(line: GrnLine): void {
    this.recalcCostFromMrp(line);
  }

  onLineCostChange(line: GrnLine): void {
    this.recalcMrpFromCost(line);
  }

  onLineMarginPercentChange(line: GrnLine): void {
    this.recalcMrpFromCost(line);
  }

  isCostEditable(line: GrnLine): boolean {
    const m = this.getLinePricingMode(line);
    return m === 'mrp_from_cost' || m === 'manual';
  }

  isMrpEditable(line: GrnLine): boolean {
    const m = this.getLinePricingMode(line);
    return m === 'cost_from_mrp' || m === 'manual';
  }

  isDiscountPctVisible(line: GrnLine): boolean {
    const m = this.getLinePricingMode(line);
    return m === 'cost_from_mrp' || m === 'supplier_contract';
  }

  isMarginPercentVisible(line: GrnLine): boolean {
    return this.getLinePricingMode(line) === 'mrp_from_cost';
  }

  isCostCalculated(line: GrnLine): boolean {
    return this.getLinePricingMode(line) === 'cost_from_mrp';
  }

  isMrpCalculated(line: GrnLine): boolean {
    return this.getLinePricingMode(line) === 'mrp_from_cost';
  }

  hasMrpLessThanCostWarning(line: GrnLine): boolean {
    const cost = line.purchaseCost ?? 0;
    const mrp = line.mrp ?? 0;
    return mrp > 0 && cost > 0 && mrp < cost;
  }

  showBatchExpiryForLine(line: GrnLine): boolean {
    // return line.batchEnabled || ['Pharmacy', 'Restaurant', 'Spare Parts', 'Textile'].includes(line.industryType);
    return true;
  }

  /** Whether to show batch/lot/expiry/quality columns in the table (any line needs them). */
  get showBatchExpirySection(): boolean {
    return this.grnLines.some((l) => this.showBatchExpiryForLine(l));
  }

  /** Whether line needs serial numbers (spec §4.3 – for electronics). */
  showSerialNumbersForLine(line: GrnLine): boolean {
    return line.productType === 'Serialized' || line.industryType === 'Electronics';
  }

  /** Whether to show Serial Numbers column (any line is Serialized or Electronics). */
  get showSerialNumbersSection(): boolean {
    return this.grnLines.some((l) => this.showSerialNumbersForLine(l));
  }

  getSerialNumbersDisplay(line: GrnLine): string {
    return (line.serialNumbers ?? []).join(', ');
  }

  setSerialNumbersFromDisplay(line: GrnLine, value: string): void {
    line.serialNumbers = value.split(/[\s,]+/).filter((s) => s.length > 0);
  }

  /** Get price for a price group on a line. */
  getLinePriceForGroup(line: GrnLine, groupId: string): number {
    return line.priceByGroup?.[groupId] ?? 0;
  }

  /** Set price for a price group on a line. */
  setLinePriceForGroup(line: GrnLine, groupId: string, value: number | string): void {
    if (!line.priceByGroup) line.priceByGroup = {};
    const v = typeof value === 'string' ? parseFloat(value) || 0 : (value ?? 0);
    line.priceByGroup[groupId] = v;
  }

  /** Apply a margin % to cost and set that value for all price groups on the line. */
  applyMarginToAllGroups(line: GrnLine, marginPct: number): void {
    const cost = line.purchaseCost ?? 0;
    const price = Math.round(cost * (1 + (marginPct ?? 0) / 100) * 100) / 100;
    if (!line.priceByGroup) line.priceByGroup = {};
    this.priceGroups.forEach((pg) => (line.priceByGroup[pg.id] = price));
  }

  openProductSearchForLine(index: number): void {
    this.selectedLineIndex = index;
    this.grnProductSearchResults = [];
    this.grnProductSearchQuery = { name: '', sku: '', category: '', hsCode: '' };
  }

  runGrnProductSearch(): void {
    this.grnProductSearchResults = [
      { name: 'Product Alpha', sku: 'SKU-001', productCode: 'PC-001', category: 'Electronics', hsCode: '8471.30', productType: 'Single', industryType: 'Electronics', batchEnabled: false },
      { name: 'Product Beta', sku: 'SKU-002', productCode: 'PC-002', category: 'Hardware', hsCode: '7308.90', productType: 'Single', industryType: 'Hardware', batchEnabled: false },
      { name: 'Product Gamma', sku: 'SKU-003', productCode: 'PC-003', category: 'Groceries', hsCode: '0402.21', productType: 'Single', industryType: 'Retail', batchEnabled: true },
    ];
  }

  selectProductForGrnLine(p: GrnProductSearchResult): void {
    if (this.selectedLineIndex === null) return;
    const line = this.grnLines[this.selectedLineIndex];
    if (line) {
      line.productId = p.id;
      line.productName = p.name;
      line.sku = p.sku;
      line.productCode = p.productCode ?? p.sku;
      line.productType = (p.productType as GrnLine['productType']) || 'Single';
      line.industryType = p.industryType ?? 'Retail';
      line.batchEnabled = p.batchEnabled ?? false;
    }
    this.closeGrnProductSearchModal();
  }

  closeGrnProductSearchModal(): void {
    const el = document.getElementById('grnProductSearchModal');
    if (el) {
      const M = (window as unknown as { bootstrap?: { Modal: { getInstance: (el: HTMLElement) => { hide: () => void } | null } } }).bootstrap?.Modal;
      const inst = M?.getInstance(el);
      if (inst) inst.hide();
    }
    this.selectedLineIndex = null;
  }

  saveDraft(): void {
    this.grnStatus = 'Draft';
    // TODO: API save draft
  }

  submitGrn(): void {
    this.grnStatus = 'Submitted';
    // TODO: API submit, validation per §10
  }

  approveGrn(): void {
    this.grnStatus = 'Approved';
    // TODO: API approve, role check §11
  }

  cancelGrn(): void {
    this.grnStatus = 'Cancelled';
    // TODO: API cancel
  }

  printOrExportPdf(): void {
    // TODO: print / export PDF
  }

  get canEdit(): boolean {
    return this.grnStatus === 'Draft';
  }

  get canApprove(): boolean {
    return this.grnStatus === 'Submitted';
  }

  get filteredSupplierOptions(): string[] {
    const q = this.supplierSearchQuery.trim().toLowerCase();
    if (!q) return this.supplierOptions;
    return this.supplierOptions.filter((s) => s.toLowerCase().includes(q));
  }

  @ViewChild('supplierDropdownTrigger') supplierDropdownTrigger?: ElementRef<HTMLElement>;

  selectSupplier(name: string): void {
    this.supplierName = name;
    this.supplierSearchQuery = '';
    this.grnForm.patchValue({ supplierName: name });
  }

  closeSupplierDropdown(): void {
    const el = this.supplierDropdownTrigger?.nativeElement;
    if (el) {
      const Dropdown = (window as unknown as { bootstrap?: { Dropdown: { getInstance: (el: HTMLElement) => { hide: () => void } | null } } }).bootstrap?.Dropdown;
      Dropdown?.getInstance(el)?.hide();
    }
  }
}
