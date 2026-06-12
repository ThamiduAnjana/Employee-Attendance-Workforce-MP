import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { routes, SidebarService } from '../../../../core/core.index';
import { RouterLink } from '@angular/router';

export interface PriceGroup {
  id: string;
  name: string;
}

export interface BatchPriceRow {
  batchNo: string;
  qtyAvailable: number;
  cost: number;
  retailPrice: number;
  wholesalePrice: number;
  priceByGroup: Record<string, number>;
  lastUpdated: string;
  isSelected: boolean;
  applyMarginPct?: number;
  priceGroupsExpanded?: boolean;
}

export interface ProductOption {
  id: string;
  name: string;
  sku: string;
  category: string;
  baseUom: string;
}

@Component({
  selector: 'app-product-price-manager',
  standalone: true,
  templateUrl: './product-price-manager.component.html',
  styleUrl: './product-price-manager.component.scss',
  imports: [CommonModule, FormsModule, RouterLink],
})
export class ProductPriceManagerComponent implements OnInit, OnChanges {
  @Input() initialProduct: ProductOption | null = null;
  @Output() closed = new EventEmitter<void>();

  // Product selector
  searchText = '';
  selectedProduct: ProductOption | null = null;
  productOptions: ProductOption[] = [
    { id: '1', name: 'Product A', sku: 'PA-001', category: 'Electronics', baseUom: 'Pcs' },
    { id: '2', name: 'Product B', sku: 'PB-002', category: 'General', baseUom: 'Box' },
  ];

  /** Price groups – same concept as purchase-add (Retail, Wholesale, etc.). */
  priceGroups: PriceGroup[] = [
    { id: 'retail', name: 'Retail' },
    { id: 'wholesale', name: 'Wholesale' },
    { id: 'cash', name: 'Cash' },
    { id: 'card', name: 'Card' },
    { id: 'mrp', name: 'MRP' },
    { id: 'special', name: 'Special' },
  ];

  // Batch table (dummy data per spec); priceByGroup synced with retailPrice/wholesalePrice for display
  batches: BatchPriceRow[] = [
    { batchNo: 'B001', qtyAvailable: 20, cost: 100, retailPrice: 120, wholesalePrice: 115, priceByGroup: { retail: 120, wholesale: 115 }, lastUpdated: '2025-02-10 14:30', isSelected: false, priceGroupsExpanded: false },
    { batchNo: 'B002', qtyAvailable: 50, cost: 95, retailPrice: 110, wholesalePrice: 105, priceByGroup: { retail: 110, wholesale: 105 }, lastUpdated: '2025-02-12 09:15', isSelected: false, priceGroupsExpanded: false },
  ];

  // Edit batch modal
  editModalOpen = false;
  editBatch: BatchPriceRow | null = null;
  editRetail = 0;
  editWholesale = 0;
  editPriceByGroup: Record<string, number> = {};
  editReason = '';
  editFormTouched = false;

  // Mass update panel
  massUpdateCollapsed = true;
  massUpdateValue = 0;
  massUpdateType: '%' | 'Fixed' = '%';
  massUpdateTarget = 'retail'; // price group id
  massUpdateOnlyWithQty = true;

  // Toast
  showToast = false;
  toastMessage = '';

  // Confirm save dialog
  showConfirmSave = false;
  confirmSaveBatch: BatchPriceRow | null = null;

  public routes = routes;

  readonly MARGIN_WARNING_THRESHOLD = 5;
  readonly COST_TOOLTIP = 'Cost is set at purchase/GRN and cannot be changed here. Use Purchase or GRN to adjust cost.';

  constructor(private sidebar: SidebarService) { }
  isCollapsed: boolean = false;

  toggleCollapse() {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  ngOnInit(): void {
    if (this.initialProduct) {
      this.applyInitialProduct(this.initialProduct);
    } else {
      this.selectedProduct = this.productOptions[0];
    }
  }

  ngOnChanges(): void {
    if (this.initialProduct) {
      this.applyInitialProduct(this.initialProduct);
    }
  }

  private applyInitialProduct(p: ProductOption): void {
    this.selectedProduct = p;
    const found = this.productOptions.find(opt => opt.id === p.id);
    if (!found) {
      this.productOptions = [p, ...this.productOptions];
    }
  }

  getBatchPriceForGroup(batch: BatchPriceRow, groupId: string): number {
    return batch.priceByGroup?.[groupId] ?? (groupId === 'retail' ? batch.retailPrice : groupId === 'wholesale' ? batch.wholesalePrice : 0);
  }

  setBatchPriceForGroup(batch: BatchPriceRow, groupId: string, value: number | string): void {
    if (!batch.priceByGroup) batch.priceByGroup = {};
    const v = typeof value === 'string' ? parseFloat(value) || 0 : (value ?? 0);
    batch.priceByGroup[groupId] = v;
    if (groupId === 'retail') batch.retailPrice = v;
    if (groupId === 'wholesale') batch.wholesalePrice = v;
  }

  applyMarginToAllGroupsForBatch(batch: BatchPriceRow, marginPct: number): void {
    const cost = batch.cost ?? 0;
    const price = Math.round(cost * (1 + (marginPct ?? 0) / 100) * 100) / 100;
    if (!batch.priceByGroup) batch.priceByGroup = {};
    this.priceGroups.forEach((pg) => (batch.priceByGroup[pg.id] = price));
    batch.retailPrice = batch.priceByGroup['retail'] ?? batch.retailPrice;
    batch.wholesalePrice = batch.priceByGroup['wholesale'] ?? batch.wholesalePrice;
  }

  isBatchPriceGroupsExpanded(batch: BatchPriceRow): boolean {
    return batch.priceGroupsExpanded === true;
  }

  toggleBatchPriceGroups(batch: BatchPriceRow): void {
    batch.priceGroupsExpanded = !batch.priceGroupsExpanded;
  }

  getMargin(batch: BatchPriceRow, price: 'retail' | 'wholesale'): number {
    const p = price === 'retail' ? (batch.priceByGroup?.['retail'] ?? batch.retailPrice) : (batch.priceByGroup?.['wholesale'] ?? batch.wholesalePrice);
    if (batch.cost <= 0 || p <= 0) return 0;
    return Math.round(((p - batch.cost) / p) * 100 * 100) / 100;
  }

  getProfitPerUnit(batch: BatchPriceRow, price: 'retail' | 'wholesale'): number {
    const p = price === 'retail' ? (batch.priceByGroup?.['retail'] ?? batch.retailPrice) : (batch.priceByGroup?.['wholesale'] ?? batch.wholesalePrice);
    return Math.round((p - batch.cost) * 100) / 100;
  }

  isBelowCost(batch: BatchPriceRow): boolean {
    const retail = batch.priceByGroup?.['retail'] ?? batch.retailPrice;
    const wholesale = batch.priceByGroup?.['wholesale'] ?? batch.wholesalePrice;
    return retail < batch.cost || wholesale < batch.cost;
  }

  isLowMargin(batch: BatchPriceRow): boolean {
    const marginRetail = this.getMargin(batch, 'retail');
    const marginWholesale = this.getMargin(batch, 'wholesale');
    return marginRetail < this.MARGIN_WARNING_THRESHOLD || marginWholesale < this.MARGIN_WARNING_THRESHOLD;
  }

  openEditModal(batch: BatchPriceRow): void {
    this.editBatch = { ...batch };
    this.editRetail = batch.retailPrice;
    this.editWholesale = batch.wholesalePrice;
    this.editPriceByGroup = { ...batch.priceByGroup };
    this.priceGroups.forEach(pg => {
      if (this.editPriceByGroup[pg.id] === undefined) {
        this.editPriceByGroup[pg.id] = this.getBatchPriceForGroup(batch, pg.id);
      }
    });
    this.editReason = '';
    this.editFormTouched = false;
    this.editModalOpen = true;
  }

  getEditPriceForGroup(groupId: string): number {
    return this.editPriceByGroup[groupId] ?? 0;
  }

  setEditPriceForGroup(groupId: string, value: number | string): void {
    const v = typeof value === 'string' ? parseFloat(value) || 0 : (value ?? 0);
    this.editPriceByGroup[groupId] = v;
  }

  closeEditModal(): void {
    this.editModalOpen = false;
    this.editBatch = null;
  }

  get editPreviewMargin(): number {
    if (!this.editBatch) return 0;
    const p = this.getEditPriceForGroup('retail');
    if (p <= 0) return 0;
    return Math.round(((p - this.editBatch.cost) / p) * 100 * 100) / 100;
  }

  get editPreviewProfit(): number {
    if (!this.editBatch) return 0;
    return Math.round((this.getEditPriceForGroup('retail') - this.editBatch.cost) * 100) / 100;
  }

  get editFormValid(): boolean {
    if (!this.editBatch) return false;
    const reasonOk = (this.editReason || '').trim().length > 0;
    const allPricesOk = this.priceGroups.every(pg => this.getEditPriceForGroup(pg.id) >= this.editBatch!.cost);
    return reasonOk && allPricesOk;
  }

  confirmSaveBatchPrice(): void {
    if (!this.editBatch || !this.editFormValid) return;
    this.showConfirmSave = true;
    this.confirmSaveBatch = this.editBatch;
  }

  saveBatchPrice(): void {
    if (!this.editBatch || !this.editFormValid) return;
    const batch = this.batches.find(b => b.batchNo === this.editBatch!.batchNo);
    if (batch) {
      batch.priceByGroup = { ...this.editPriceByGroup };
      batch.retailPrice = this.editPriceByGroup['retail'] ?? batch.retailPrice;
      batch.wholesalePrice = this.editPriceByGroup['wholesale'] ?? batch.wholesalePrice;
      batch.lastUpdated = new Date().toISOString().slice(0, 16).replace('T', ' ');
    }
    this.showConfirmSave = false;
    this.confirmSaveBatch = null;
    this.closeEditModal();
    this.showToastMessage('Batch price saved successfully.');
  }

  cancelConfirmSave(): void {
    this.showConfirmSave = false;
    this.confirmSaveBatch = null;
  }

  saveRowInline(batch: BatchPriceRow): void {
    // Inline save could open confirm then apply; for simplicity we just show toast
    batch.lastUpdated = new Date().toISOString().slice(0, 16).replace('T', ' ');
    this.showToastMessage('Prices updated.');
  }

  toggleBatchSelection(batch: BatchPriceRow): void {
    batch.isSelected = !batch.isSelected;
  }

  get allBatchesSelected(): boolean {
    return this.batches.length > 0 && this.batches.every(batch => batch.isSelected);
  }

  toggleSelectAll(checked: boolean): void {
    this.batches.forEach(batch => { batch.isSelected = checked; });
  }

  get selectedBatches(): BatchPriceRow[] {
    let list = this.batches.filter(b => b.isSelected);
    if (this.massUpdateOnlyWithQty) {
      list = list.filter(b => b.qtyAvailable > 0);
    }
    return list;
  }

  applyMassUpdate(): void {
    const val = this.massUpdateValue;
    const type = this.massUpdateType;
    const groupId = this.massUpdateTarget;
    this.selectedBatches.forEach(b => {
      const base = this.getBatchPriceForGroup(b, groupId);
      const newVal = type === '%' ? base * (1 + val / 100) : base + val;
      const rounded = Math.round(newVal * 100) / 100;
      this.setBatchPriceForGroup(b, groupId, rounded);
      b.lastUpdated = new Date().toISOString().slice(0, 16).replace('T', ' ');
    });
    this.showToastMessage('Mass update applied to selected batches.');
  }

  private showToastMessage(msg: string): void {
    this.toastMessage = msg;
    this.showToast = true;
    setTimeout(() => { this.showToast = false; }, 3000);
  }

  closeManager(): void {
    this.closed.emit();
  }
}
