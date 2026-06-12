import { Component, DestroyRef, inject, OnDestroy, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { take } from 'rxjs';
import { SidebarService, routes } from '../../../../core/core.index';
import { Editor, NgxEditorModule, Toolbar } from 'ngx-editor';
import { RouterLink } from '@angular/router';
import { MatSelectModule } from '@angular/material/select';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TagInputModule } from 'ngx-chips';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddCategoryComponent } from '../../category/add-category/add-category.component';
import { AddBrandComponent } from '../../brand-list/add-brand/add-brand.component';
import { ProductEnum } from '../../../../store/products';
import { AppState } from '../../../../store';
import { CategoriesActions, Category, selectAllCategories } from '../../../../store/categories';
import { BrandsActions, Brand, selectAllBrands } from '../../../../store/brands';
import { ProductsActions } from '../../../../store/products/products.actions';
import { UnitsActions, Unit, selectAllUnits } from '../../../../store/units';
interface data {
  value: string;
}

/** One row in the Pricing grid (spec §6) */
export interface PricingRow {
  uom: string;
  location: string;
  priceType: 'cost' | 'retail' | 'wholesale' | 'dealer' | 'online' | 'special';
  minQty: number;
  maxQty: number;
  price: number;
  startDate: string;
  endDate: string;
}

/** One row in the UOM grid (spec §8) */
export interface UomRow {
  unitName: string;
  conversionFactor: number;
  allowSale: boolean;
  allowPurchase: boolean;
  precision: number;
}

/** Combo: child product row (spec §10) */
export interface ComboRow {
  childProduct: string;
  uom: string;
  quantity: number;
  cost: number;
  price: number;
  deductStock: boolean;
}

/** BOM: raw material row (spec §10) */
export interface BomRow {
  rawMaterial: string;
  quantity: number;
  uom: string;
  wastagePct: number;
}

/** Batch grid row (spec §12) */
export interface BatchRow {
  batchNo: string;
  lotNo: string;
  mfgDate: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
  location: string;
  status: 'active' | 'expired' | 'blocked';
}

/** Serial grid row (spec §12) */
export interface SerialRow {
  serialNo: string;
  warrantyEndDate: string;
  status: 'available' | 'sold';
}

/** Branch–warehouse row (spec §13). A branch can have single or multiple warehouses; opening stock is per warehouse. */
export interface LocationRow {
  branchName: string;
  warehouseName: string;
  openingStock: number;
  rackBinNo: string;
  reorderLevel: number;
  branchPriceOverride: number | null;
}

/** Restaurant: product extra (e.g. extra cheese) */
export interface ProductExtraRow {
  name: string;
  price: number;
}

/** Variant row (Variants tab); recipeBom used when industry = restaurant for recipe per variation */
export interface VariantRow {
  variationName: string;
  variantValue: string;
  sku: string;
  quantity: number;
  price: number;
  recipeBom: BomRow[];
}

@Component({
  selector: 'app-add-product',
  templateUrl: './add-product.component.html',
  styleUrl: './add-product.component.scss',
  imports: [NgxEditorModule, RouterLink, MatSelectModule, FormsModule, ReactiveFormsModule, CommonModule, TagInputModule, BsDatepickerModule]
})
export class AddProductComponent implements OnInit, OnDestroy {
  /** Universal Product UI state (see md_files/universal-product-ui-spec.md) */
  industryType:
    | 'pharmacy'
    | 'grocery'
    | 'restaurant'
    | 'hardware'
    | 'spare_parts'
    | 'retail'
    | 'wholesale' = 'grocery';

  productType: 'single' | 'variant' | 'combo' | 'service' | 'manufactured' =
    'single';

  // Feature flags (drive tab/field visibility)
  isStockTracked = true;
  isBatchEnabled = false;
  isSerialEnabled = false;
  isRecipeEnabled = false;
  isCombo = false;
  isWeightBased = false;
  isPrescriptionRequired = false;
  isWarrantyEnabled = false;
  // Industry-specific toggles (UI-only for now)
  isAllergen = false;
  preparationTime: number | null = null;

  // General product flags
  fastMoving = false;
  showInMainMenu = false;
  notForSale = false;
  subName = '';
  hsCode = '';
  /** Pharmacy: storage condition (e.g. refrigerated, room temp) */
  storageCondition = '';
  /** Pharmacy: salt / active ingredient composition */
  saltComposition = '';
  /** Pharmacy: OTC or prescription */
  drugType = '';

  /** Salt composition & storage dropdown options (see store/products/product.enum.ts) */
  readonly ProductEnum = ProductEnum;

  // Product Name: autocomplete + advanced search (UI only)
  productName = '';
  productSuggestions = ['Product A', 'Product B', 'Product C', 'Steel Rod 2m', 'PVC Pipe 1/2"'];
  showProductDropdown = false;
  advancedSearchQuery = { name: '', sku: '', category: '', hsCode: '' };
  advancedSearchResults: { name: string; sku: string; category: string; hsCode: string }[] = [];

  openAdvancedSearchModal(): void {
    this.advancedSearchResults = [];
    this.advancedSearchQuery = { name: '', sku: '', category: '', hsCode: '' };
  }
  runAdvancedSearch(): void {
    // UI only: mock results
    this.advancedSearchResults = [
      { name: 'Product Alpha', sku: 'SKU-001', category: 'Electronics', hsCode: '8471.30' },
      { name: 'Product Beta', sku: 'SKU-002', category: 'Hardware', hsCode: '7308.90' },
      { name: 'Product Gamma', sku: 'SKU-003', category: 'Groceries', hsCode: '0402.21' },
    ];
  }
  selectProductFromSearch(p: { name: string; sku: string; category: string; hsCode: string }): void {
    this.productName = p.name;
    this.hsCode = p.hsCode ?? '';
    this.closeAdvancedSearchModal();
  }
  closeAdvancedSearchModal(): void {
    const el = document.getElementById('productAdvancedSearchModal');
    if (el) {
      const M = (window as unknown as { bootstrap?: { Modal: { getInstance: (el: HTMLElement) => { hide: () => void } | null } } }).bootstrap?.Modal;
      const inst = M?.getInstance(el);
      if (inst) inst.hide();
    }
  }

  // Restaurant: variable item recipe variation (when productType = variant)
  recipeVariation = false;
  // Restaurant: product extras (e.g. extra cheese)
  productExtras: ProductExtraRow[] = [{ name: '', price: 0 }];

  // Hardware: length and fraction (e.g. 2 1/4") + Length & Fraction Handling spec
  partNumber = '';
  compatibilityInfo = '';
  warrantyPeriodMonths: number | null = null;
  hardwareLength: number | null = null;
  hardwareLengthFraction: '' | '1/4' | '1/2' | '3/4' = '';
  /** Hardware spec: product is sold by length (meter, foot, etc.) */
  isLengthBased = false;
  /** Hardware spec: allow fractional qty (e.g. 0.25, 1.5, 2.75) */
  allowFractionalQty = true;
  /** UI: mode selector for length/thickness handling */
  lengthHandlingMode: 'default' | 'length' | 'thickness' = 'default';
  /** Hardware spec: decimal places for length qty (e.g. 2 or 3) */
  lengthPrecision = 2;
  /** Hardware spec: how to round length qty */
  lengthRoundingMethod: 'round' | 'floor' | 'ceil' = 'round';

  // Employee commission: amount or percentage (product-wise)
  employeeCommissionType: 'amount' | 'percentage' = 'percentage';
  employeeCommissionValue: number | null = null;

  // Inventory (spec §7)
  negativeStockAllowed = false;
  openingStock = 20;
  minStockLevel = 0;
  maxStockLevel = 0;
  reorderLevel = 15;
  stockValuationMethod: 'FIFO' | 'AVG' = 'FIFO';

  // Pricing grid (spec §6) – add/remove rows
  pricingRows: PricingRow[] = [
    {
      uom: '',
      location: '',
      priceType: 'retail',
      minQty: 0,
      maxQty: 0,
      price: 0,
      startDate: '',
      endDate: '',
    },
  ];

  // UOM grid (spec §8) – add/remove rows
  /** Shared UOM options: Units tab base unit + combo, BOM, etc. (`value` = LocalAgent UOM server id, or legacy string code until API loads). */
  uomOptions: { value: string | number; label: string }[] = [
    { value: 'kg', label: 'Kg' },
    { value: 'pcs', label: 'Pcs' },
    { value: 'L', label: 'L' },
    { value: 'dz', label: 'dz' },
    { value: 'box', label: 'Box' },
    { value: 'meter', label: 'Meter' },
    { value: 'foot', label: 'Foot' },
  ];
  uomRows: UomRow[] = [
    { unitName: 'kg', conversionFactor: 1, allowSale: true, allowPurchase: true, precision: 2 },
    { unitName: 'pack', conversionFactor: 0.5, allowSale: true, allowPurchase: false, precision: 2 },
  ];

  // Variant rows (Variants tab); when restaurant, each can have recipe per variation
  variantRows: VariantRow[] = [
    { variationName: 'color', variantValue: 'red', sku: '1234', quantity: 2, price: 50000, recipeBom: [] },
    { variationName: 'color', variantValue: 'black', sku: '2345', quantity: 2, price: 50000, recipeBom: [] },
  ];
  expandedVariantRecipeIndex: number | null = null;

  // Combo / Recipe (spec §10)
  comboRows: ComboRow[] = [{ childProduct: '', uom: '', quantity: 0, cost: 0, price: 0, deductStock: true }];
  bomRows: BomRow[] = [{ rawMaterial: '', quantity: 0, uom: '', wastagePct: 0 }];

  // Batch & Serial (spec §12)
  batchRows: BatchRow[] = [
    { batchNo: '', lotNo: '', mfgDate: '', expiryDate: '', quantity: 0, costPrice: 0, location: '', status: 'active' },
  ];
  serialRows: SerialRow[] = [{ serialNo: '', warrantyEndDate: '', status: 'available' }];

  // Branches + Warehouses (spec §13): each row = branch + warehouse; opening stock per warehouse
  locationRows: LocationRow[] = [
    { branchName: '', warehouseName: '', openingStock: 0, rackBinNo: '', reorderLevel: 0, branchPriceOverride: null },
  ];

  // Images & Barcode (spec §14)
  barcodePreview = '';
  printLabelTemplate = '';

  get isPharmacy(): boolean {
    return this.industryType === 'pharmacy';
  }
  get isRestaurant(): boolean {
    return this.industryType === 'restaurant';
  }
  get isHardwareOrSpareParts(): boolean {
    return this.industryType === 'hardware' || this.industryType === 'spare_parts';
  }

  /** Restaurant + variant: show recipe variation option */
  get isRestaurantVariant(): boolean {
    return this.isRestaurant && this.productType === 'variant';
  }

  addProductExtra(): void {
    this.productExtras.push({ name: '', price: 0 });
  }
  removeProductExtra(index: number): void {
    if (this.productExtras.length > 1) this.productExtras.splice(index, 1);
  }

  /** Restaurant: ensure variant has recipeBom and toggle expand */
  toggleVariantRecipe(index: number): void {
    const row = this.variantRows[index];
    if (!row.recipeBom || row.recipeBom.length === 0) {
      row.recipeBom = [{ rawMaterial: '', quantity: 0, uom: '', wastagePct: 0 }];
    }
    this.expandedVariantRecipeIndex = this.expandedVariantRecipeIndex === index ? null : index;
  }
  addVariantRecipeRow(variantIndex: number): void {
    const bom = this.variantRows[variantIndex].recipeBom;
    if (!bom) this.variantRows[variantIndex].recipeBom = [];
    this.variantRows[variantIndex].recipeBom.push({ rawMaterial: '', quantity: 0, uom: '', wastagePct: 0 });
  }
  removeVariantRecipeRow(variantIndex: number, bomIndex: number): void {
    const bom = this.variantRows[variantIndex].recipeBom;
    if (bom && bom.length > 1) bom.splice(bomIndex, 1);
  }
  addVariantRow(): void {
    this.variantRows.push({
      variationName: '', variantValue: '', sku: '', quantity: 0, price: 0,
      recipeBom: [],
    });
  }
  removeVariantRow(index: number): void {
    if (this.variantRows.length > 1) {
      this.variantRows.splice(index, 1);
      if (this.expandedVariantRecipeIndex === index) this.expandedVariantRecipeIndex = null;
      else if (this.expandedVariantRecipeIndex !== null && this.expandedVariantRecipeIndex > index) {
        this.expandedVariantRecipeIndex = this.expandedVariantRecipeIndex - 1;
      }
    }
  }

  hasVariantRecipe(row: VariantRow): boolean {
    return !!(row.recipeBom && row.recipeBom.length > 0 && row.recipeBom.some(b => !!(b.rawMaterial || b.quantity)));
  }

  // Spec-driven tab visibility
  get showInventoryTab(): boolean {
    return this.productType !== 'service';
  }
  get showUomTab(): boolean {
    return this.productType !== 'service';
  }
  get showVariantsTab(): boolean {
    return this.productType === 'variant';
  }
  get showComboRecipeTab(): boolean {
    return (
      this.productType === 'combo' ||
      this.productType === 'manufactured' ||
      this.isRecipeEnabled
    );
  }
  get showBatchSerialTab(): boolean {
    return (
      this.productType !== 'service' &&
      (this.isBatchEnabled || this.isSerialEnabled)
    );
  }

  isProductVisible: boolean = true;
  isProductVisible1: boolean = true;
  editor!: Editor;
  toolbar: Toolbar = [
    ['bold', 'italic', 'format_clear'],
    ['underline', 'strike'],
    [{ heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
    ['image'],
    ['link'],
  ];
  public routes = routes;
  public selectedValue1 = '';
  public selectedValue2 = '';
  public selectedValue3 = '';
  public selectedValue4 = '';
  public selectedValue5 = '';
  public selectedValue6 = '';
  public selectedValue7 = '';
  public selectedValue8 = '';
  public selectedValue9 = '';
  public selectedValue10 = '';
  public selectedValue11 = '';

  selectedList1: data[] = [
    { value: 'Choose' },
    { value: 'Thomas' },
    { value: 'Rasmussen' },
    { value: 'Fred john' },
  ];
  selectedList2: data[] = [
    { value: 'Choose' },
    { value: 'Legendary' },
    { value: 'Determined' },
    { value: 'Sincere' },
  ];
  selectedList3: data[] = [
    { value: 'Choose' },
    { value: 'Lenovo' },
    { value: 'Electronics' },
  ];
  selectedList4: data[] = [
    { value: 'Choose' },
    { value: 'Lenovo' },
    { value: 'Electronics' },
  ];
  selectedList5: data[] = [
    { value: 'Choose' },
    { value: 'Fruits' },
    { value: 'Computers' },
    { value: 'Shoes' },
  ];
  selectedList6: data[] = [
    { value: 'Choose' },
    { value: 'Nike' },
    { value: 'Bolt' },
  ];
  selectedList7: data[] = [
    { value: 'Choose' },
    { value: 'Kg' },
    { value: 'Pc' },
  ];
  selectedList8: data[] = [{ value: 'Exclusive' }, { value: 'Sales Tax' }];
  selectedList9: data[] = [
    { value: 'Choose' },
    { value: 'Percentage' },
    { value: 'Cash' },
  ];
  selectedList10: data[] = [
    { value: 'Choose' },
    { value: 'Percentage' },
    { value: 'Cash' },
  ];
  selectedList11: data[] = [
    { value: 'Choose' },
    { value: 'Code34' },
    { value: 'Code35' },
    { value: 'Code36' },
  ];
  selectedList12: data[] = [
    { value: 'Choose' },
    { value: 'Code34' },
    { value: 'Code35' },
    { value: 'Code36' },
  ];
  tags = ['red', 'Black'];

  /** Categories from LocalAgent for the Category (multiple) field */
  productCategories: Category[] = [];
  selectedProductCategoryIds: string[] = [];
  private pendingCategoryNameToSelect: string | null = null;

  /** Brands from LocalAgent for the Brand field */
  productBrands: Brand[] = [];
  selectedBrandId: string | null = null;
  private pendingBrandNameToSelect: string | null = null;

  /** Root product form: nested generalInfo, pricing, inventory */
  productForm!: FormGroup;

  /** Nested groups (same FormGroup instances as on productForm) for template [formGroup] bindings */
  get generalInfoForm(): FormGroup {
    return this.productForm.get('generalInfo') as FormGroup;
  }

  get pricingForm(): FormGroup {
    return this.productForm.get('pricing') as FormGroup;
  }

  get inventoryForm(): FormGroup {
    return this.productForm.get('inventory') as FormGroup;
  }

  constructor(private sidebar: SidebarService) { }
  private modalService = inject(BsModalService);
  private store = inject(Store<AppState>);
  private fb = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  private modalRef?: BsModalRef;
  isCollapsed: boolean = false;
  toggleCollapse() {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  openAddCategoryModal(): void {
    this.modalRef = this.modalService.show(AddCategoryComponent, {
      class: 'modal-lg',
      keyboard: false,
    });
    const content = this.modalRef.content as AddCategoryComponent | undefined;
    content?.onClose.pipe(take(1)).subscribe((result) => {
      if (result?.success) {
        this.pendingCategoryNameToSelect = result?.category?.name?.trim?.() || null;
        this.store.dispatch(CategoriesActions.loadCategories({ limit: 500 }));
      }
    });
  }

  openAddBrandModal(): void {
    this.modalRef = this.modalService.show(AddBrandComponent, {
      class: 'modal-lg',
      keyboard: false,
    });
    const content = this.modalRef.content as AddBrandComponent | undefined;
    content?.onClose.pipe(take(1)).subscribe((result) => {
      if (result?.success) {
        this.pendingBrandNameToSelect = result?.brand?.name?.trim?.() || null;
        this.store.dispatch(BrandsActions.loadBrands({ limit: 100 }));
      }
    });
  }

  public image: boolean[] = [true, true, true];

  public removeImg(index: number) {
    this.image[index] = !this.image[index];
  }
  ngOnInit(): void {
    this.editor = new Editor();
    this.initProductForm();
    this.applyDynamicRules();
    this.loadCategories();
    this.loadBrands();
    this.loadUoms();
  }

  ngOnDestroy(): void {
    this.editor.destroy();
  }
  isVisible = false;
  addRow(): void {
    this.isVisible = true;
  }
  removeRow(): void {
    this.isVisible = false;
  }
  isImage: boolean[] = [false];
  imageRemove(index: number): void {
    this.isImage[index] = !this.isImage[index];
  }

  onIndustryTypeChange(industryTypeId?: number): void {
    const id = (industryTypeId ?? (this.generalInfoForm.get('industryTypeId')?.value as number | null)) ?? null;
    const key = ProductEnum.industryTypeOptions.find((o) => o.value === id)?.key;
    this.industryType = (key as any) ?? 'grocery';
    this.applyDynamicRules();
  }

  onProductTypeChange(productTypeId?: string): void {
    this.productType = (productTypeId ?? (this.generalInfoForm.get('productTypeId')?.value as any)) ?? 'single';
    this.applyDynamicRules();
  }

  addPricingRow(): void {
    this.pricingRows.push({
      uom: '',
      location: '',
      priceType: 'retail',
      minQty: 0,
      maxQty: 0,
      price: 0,
      startDate: '',
      endDate: '',
    });
  }

  removePricingRow(index: number): void {
    if (this.pricingRows.length > 1) {
      this.pricingRows.splice(index, 1);
    }
  }

  addUomRow(): void {
    this.uomRows.push({
      unitName: '',
      conversionFactor: 0,
      allowSale: true,
      allowPurchase: true,
      precision: 2,
    });
  }

  removeUomRow(index: number): void {
    if (this.uomRows.length > 1) {
      this.uomRows.splice(index, 1);
    }
  }

  addComboRow(): void {
    this.comboRows.push({ childProduct: '', uom: '', quantity: 0, cost: 0, price: 0, deductStock: true });
  }

  /** Rough estimate: sum of (quantity × cost) for all combo lines */
  get estimatedComboCost(): number {
    return this.comboRows.reduce((sum, row) => sum + (row.quantity ?? 0) * (row.cost ?? 0), 0);
  }

  /** Rough estimate: sum of (quantity × price) for all combo lines */
  get estimatedComboPrice(): number {
    return this.comboRows.reduce((sum, row) => sum + (row.quantity ?? 0) * (row.price ?? 0), 0);
  }

  removeComboRow(index: number): void {
    if (this.comboRows.length > 1) this.comboRows.splice(index, 1);
  }
  addBomRow(): void {
    this.bomRows.push({ rawMaterial: '', quantity: 0, uom: '', wastagePct: 0 });
  }
  removeBomRow(index: number): void {
    if (this.bomRows.length > 1) this.bomRows.splice(index, 1);
  }
  addBatchRow(): void {
    this.batchRows.push({
      batchNo: '', lotNo: '', mfgDate: '', expiryDate: '', quantity: 0, costPrice: 0, location: '', status: 'active',
    });
  }
  removeBatchRow(index: number): void {
    if (this.batchRows.length > 1) this.batchRows.splice(index, 1);
  }
  addSerialRow(): void {
    this.serialRows.push({ serialNo: '', warrantyEndDate: '', status: 'available' });
  }
  removeSerialRow(index: number): void {
    if (this.serialRows.length > 1) this.serialRows.splice(index, 1);
  }
  addLocationRow(): void {
    this.locationRows.push({ branchName: '', warehouseName: '', openingStock: 0, rackBinNo: '', reorderLevel: 0, branchPriceOverride: null });
  }
  removeLocationRow(index: number): void {
    if (this.locationRows.length > 1) this.locationRows.splice(index, 1);
  }

  /** Spec §12: Expiry Date > MFG Date */
  getBatchRowError(row: BatchRow): string | null {
    if (!row.mfgDate || !row.expiryDate) return null;
    const mfg = new Date(row.mfgDate).getTime();
    const exp = new Date(row.expiryDate).getTime();
    if (!mfg || !exp) return null;
    return exp > mfg ? null : 'Expiry Date must be after MFG Date';
  }

  generateBarcode(): void {
    this.barcodePreview = 'PREVIEW-' + Math.random().toString(36).slice(2, 10).toUpperCase();
  }

  /** Spec: Price > 0, Min Qty <= Max Qty */
  getPricingRowError(row: PricingRow): string | null {
    if (row.price <= 0) return 'Price must be > 0';
    if (row.minQty > row.maxQty && (row.minQty !== 0 || row.maxQty !== 0)) return 'Min Qty must be ≤ Max Qty';
    return null;
  }

  private applyDynamicRules(): void {
    // Product type rules (spec)
    if (this.productType === 'service') {
      this.isStockTracked = false;
      this.isBatchEnabled = false;
      this.isSerialEnabled = false;
      this.isRecipeEnabled = false;
      this.isCombo = false;
      return;
    }

    // Keep combo flag in sync
    this.isCombo = this.productType === 'combo';

    // Industry rules (spec)
    if (this.isPharmacy) {
      // Pharmacy typically needs batch/expiry and prescription support
      this.isBatchEnabled = true;
      // Let user toggle prescription flag; don’t force it on
    } else if (this.isRestaurant) {
      // Restaurant: recipe tab is relevant; batch is usually not
      this.isRecipeEnabled = true;
      this.isBatchEnabled = false;
      this.isSerialEnabled = false;
    } else if (this.isHardwareOrSpareParts) {
      // Hardware/spare parts: serial + warranty are common
      this.isSerialEnabled = true;
      this.isWarrantyEnabled = true;
    }

    // Manufactured implies recipe/BOM
    if (this.productType === 'manufactured') {
      this.isRecipeEnabled = true;
    }
  }

  private loadCategories(): void {
    this.store.dispatch(CategoriesActions.loadCategories({ limit: 500 }));
    this.store
      .select(selectAllCategories)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((categories: Category[]) => {
        this.productCategories = categories;
        this.generalInfoForm.get('productCategories')?.updateValueAndValidity({ emitEvent: false });

        // If a category was just created from modal, append it to selected categories after refresh.
        if (this.pendingCategoryNameToSelect) {
          const createdCategory = categories.find(
            (c) => c.name?.trim()?.toLowerCase() === this.pendingCategoryNameToSelect?.toLowerCase()
          );
          if (createdCategory?.id) {
            const currentSelection: string[] = this.generalInfoForm.get('productCategories')?.value ?? [];
            if (!currentSelection.includes(createdCategory.id)) {
              const updatedSelection = [...currentSelection, createdCategory.id];
              this.selectedProductCategoryIds = updatedSelection;
              this.generalInfoForm.get('productCategories')?.setValue(updatedSelection, { emitEvent: true });
            }
            this.pendingCategoryNameToSelect = null;
          }
        }
      });
  }

  private loadBrands(): void {
    this.store.dispatch(BrandsActions.loadBrands({ limit: 100 }));
    this.store
      .select(selectAllBrands)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((brands: Brand[]) => {
        this.productBrands = brands;
        this.generalInfoForm.get('productBrand')?.updateValueAndValidity({ emitEvent: false });

        // If a brand was just created from modal, auto-select it after refresh.
        if (this.pendingBrandNameToSelect) {
          const createdBrand = brands.find(
            (b) => b.name?.trim()?.toLowerCase() === this.pendingBrandNameToSelect?.toLowerCase()
          );
          if (createdBrand?.id) {
            this.selectedBrandId = createdBrand.id;
            this.generalInfoForm.get('productBrand')?.setValue(createdBrand.id, { emitEvent: true });
            this.pendingBrandNameToSelect = null;
          }
        }
      });
  }

  private loadUoms(): void {
    this.store.dispatch(UnitsActions.loadUnits({ limit: 200 }));
    this.store
      .select(selectAllUnits)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((units: Unit[]) => {
        const next = units
          .filter((u) => u.status === 'active')
          .map((u) => ({ value: Number(u.id), label: `${u.name} (${u.code})` }))
          .filter((o) => Number.isFinite(o.value));
        if (next.length === 0) {
          return;
        }
        this.uomOptions = next;
        const baseCtl = this.productForm?.get('generalInfo')?.get('baseUomId');
        const v = baseCtl?.value;
        if (baseCtl && (v == null || v === -1 || v === '')) {
          baseCtl.setValue(next[0].value, { emitEvent: false });
        }
      });
  }

  private initProductForm(): void {
    this.productForm = this.fb.group({
      generalInfo: this.fb.group({
        name: ['',Validators.required],
        industryTypeId: [ProductEnum.industryTypeOptions.find((o) => o.key === 'grocery')?.value ?? 2, Validators.required],
        productTypeId: ['single',Validators.required],
        subName: [],
        slug: ['', Validators.required],
        hsCode: [],
        sku: ['', Validators.required],
        productCategories: [[] as string[], Validators.required],
        productBrand: [null,Validators.required],
        sellingType: ['', Validators.required],
        status: ['active'],
        drugType: [''],
        saltComposition: [''],
        storageCondition: [''],
        preparationTime: [null],
        isAllergen: [false],
        recipeVariation: [false],
        partNumber: [''],
        compatibilityInfo: [''],
        warrantyPeriodMonths: [null],
        lengthHandlingMode: ['default'],
        lengthPrecision: [2],
        lengthRoundingMethod: ['round'],
        fastMoving: [false],
        showInMainMenu: [false],
        notForSale: [false],
        employeeCommissionType: ['percentage'],
        employeeCommissionValue: [null],
        baseUomId: [-1],
        barcode: [''],
      }),
      pricing: this.fb.group({
        price: [0],
        discount: [0],
      }),
      inventory: this.fb.group({
        stock: [this.openingStock],
        minStock: [this.minStockLevel],
      }),
    });

    this.generalInfoForm
      .get('name')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string) => {
        this.productName = value ?? '';
      });

    this.generalInfoForm
      .get('subName')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string) => {
        this.subName = value ?? '';
      });

    this.generalInfoForm
      .get('hsCode')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string) => {
        this.hsCode = value ?? '';
      });

    this.generalInfoForm
      .get('productCategories')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string[]) => {
        this.selectedProductCategoryIds = value ?? [];
      });

    this.generalInfoForm
      .get('productBrand')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string | null) => {
        this.selectedBrandId = value;
      });

    this.generalInfoForm
      .get('drugType')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string) => {
        this.drugType = value ?? '';
      });

    this.generalInfoForm
      .get('saltComposition')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string) => {
        this.saltComposition = value ?? '';
      });

    this.generalInfoForm
      .get('storageCondition')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string) => {
        this.storageCondition = value ?? '';
      });

    this.generalInfoForm
      .get('preparationTime')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: number | null) => {
        this.preparationTime = value;
      });

    this.generalInfoForm
      .get('isAllergen')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: boolean) => {
        this.isAllergen = !!value;
      });

    this.generalInfoForm
      .get('recipeVariation')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: boolean) => {
        this.recipeVariation = !!value;
      });

    this.generalInfoForm
      .get('partNumber')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string) => {
        this.partNumber = value ?? '';
      });

    this.generalInfoForm
      .get('compatibilityInfo')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: string) => {
        this.compatibilityInfo = value ?? '';
      });

    this.generalInfoForm
      .get('warrantyPeriodMonths')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: number | null) => {
        this.warrantyPeriodMonths = value;
      });

    this.generalInfoForm
      .get('lengthHandlingMode')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: 'default' | 'length' | 'thickness') => {
        this.lengthHandlingMode = value ?? 'default';
      });

    this.generalInfoForm
      .get('lengthPrecision')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: number) => {
        this.lengthPrecision = value ?? 2;
      });

    this.generalInfoForm
      .get('lengthRoundingMethod')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: 'round' | 'floor' | 'ceil') => {
        this.lengthRoundingMethod = value ?? 'round';
      });

    this.generalInfoForm
      .get('fastMoving')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: boolean) => {
        this.fastMoving = !!value;
      });

    this.generalInfoForm
      .get('showInMainMenu')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: boolean) => {
        this.showInMainMenu = !!value;
      });

    this.generalInfoForm
      .get('notForSale')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: boolean) => {
        this.notForSale = !!value;
      });

    this.generalInfoForm
      .get('employeeCommissionType')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: 'amount' | 'percentage') => {
        this.employeeCommissionType = value ?? 'percentage';
      });

    this.generalInfoForm
      .get('employeeCommissionValue')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value: number | null) => {
        this.employeeCommissionValue = value;
      });
  }

  addProduct(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    // Dispatch the nested form value shape expected by `products.effects.ts`
    // and `ProductMapperService.toCreateRequest()`.
    const productFormValue = this.productForm.getRawValue();

    this.store.dispatch(
      ProductsActions.createProduct({
        productFormValue: productFormValue as any,
     })
    );
  }


}