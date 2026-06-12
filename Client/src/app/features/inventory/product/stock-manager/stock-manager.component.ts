import { Component, EventEmitter, Input, OnChanges, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { routes, SidebarService, ToastersService } from '../../../../core/core.index';
import { RouterLink } from '@angular/router';

export interface StockBatch {
  id: string;
  batchNo: string;
  lotNo: string;
  qtyAvailable: number;
  qtyReserved: number;
  qtyDamaged: number;
  expiryDate: string;
  manufacturingDate: string;
  location: string;
  isSelected: boolean;
}

export interface StockLocation {
  id: string;
  name: string;
  type: 'branch' | 'warehouse';
  currentQty: number;
}

export interface ProductStockOption {
  id: string;
  name: string;
  sku: string;
  category: string;
  baseUom: string;
  totalQty: number;
}

@Component({
  selector: 'app-stock-manager',
  standalone: true,
  templateUrl: './stock-manager.component.html',
  styleUrl: './stock-manager.component.scss',
  imports: [CommonModule, FormsModule, RouterLink],
})
export class StockManagerComponent implements OnInit, OnChanges {
  @Input() initialProduct: ProductStockOption | null = null;
  @Output() closed = new EventEmitter<void>();

  private toaster = inject(ToastersService);

  // Product selector
  searchText = '';
  selectedProduct: ProductStockOption | null = null;
  productOptions: ProductStockOption[] = [
    { id: '1', name: 'Product A', sku: 'PA-001', category: 'Electronics', baseUom: 'Pcs', totalQty: 150 },
    { id: '2', name: 'Product B', sku: 'PB-002', category: 'General', baseUom: 'Box', totalQty: 75 },
  ];

  // Stock batches
  batches: StockBatch[] = [
    {
      id: 'b1',
      batchNo: 'BATCH-001',
      lotNo: 'LOT-2025-001',
      qtyAvailable: 50,
      qtyReserved: 10,
      qtyDamaged: 2,
      expiryDate: '2026-12-31',
      manufacturingDate: '2024-01-15',
      location: 'Main Warehouse - Rack A1',
      isSelected: false,
    },
    {
      id: 'b2',
      batchNo: 'BATCH-002',
      lotNo: 'LOT-2025-002',
      qtyAvailable: 80,
      qtyReserved: 5,
      qtyDamaged: 0,
      expiryDate: '2027-06-30',
      manufacturingDate: '2024-06-10',
      location: 'Main Warehouse - Rack B2',
      isSelected: false,
    },
    {
      id: 'b3',
      batchNo: 'BATCH-003',
      lotNo: 'LOT-2025-003',
      qtyAvailable: 20,
      qtyReserved: 0,
      qtyDamaged: 5,
      expiryDate: '2025-09-15',
      manufacturingDate: '2023-09-20',
      location: 'Warehouse A - Rack C3',
      isSelected: false,
    },
  ];

  // Stock locations (branches and warehouses)
  locations: StockLocation[] = [
    { id: 'loc1', name: 'Main Branch', type: 'branch', currentQty: 100 },
    { id: 'loc2', name: 'North Branch', type: 'branch', currentQty: 30 },
    { id: 'loc3', name: 'South Branch', type: 'branch', currentQty: 20 },
    { id: 'loc4', name: 'Main Warehouse', type: 'warehouse', currentQty: 150 },
    { id: 'loc5', name: 'Warehouse A', type: 'warehouse', currentQty: 75 },
    { id: 'loc6', name: 'Warehouse B', type: 'warehouse', currentQty: 45 },
  ];

  // Adjustment modal
  adjustmentModalOpen = false;
  adjustmentBatch: StockBatch | null = null;
  adjustmentType: 'add' | 'reduce' | 'damage' = 'add';
  adjustmentQty = 0;
  adjustmentReason = '';
  adjustmentFormTouched = false;

  // Transfer modal
  transferModalOpen = false;
  transferBatch: StockBatch | null = null;
  transferQty = 0;
  transferFromLocation: StockLocation | null = null;
  transferToLocation: StockLocation | null = null;
  transferReason = '';
  transferFormTouched = false;

  // Toast
  showToast = false;
  toastMessage = '';
  toastType: 'success' | 'error' | 'warning' = 'success';

  allBatchesSelected = false;

  public routes = routes;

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

  private applyInitialProduct(product: ProductStockOption): void {
    this.selectedProduct = product;
    this.searchText = product.name;
  }

  closeManager(): void {
    this.closed.emit();
  }

  toggleSelectAll(checked: boolean): void {
    this.allBatchesSelected = checked;
    this.batches.forEach((b) => (b.isSelected = checked));
  }

  get selectedBatches(): StockBatch[] {
    return this.batches.filter((b) => b.isSelected);
  }

  get totalAvailableQty(): number {
    return this.batches.reduce((sum, b) => sum + b.qtyAvailable, 0);
  }

  get totalReservedQty(): number {
    return this.batches.reduce((sum, b) => sum + b.qtyReserved, 0);
  }

  get totalDamagedQty(): number {
    return this.batches.reduce((sum, b) => sum + b.qtyDamaged, 0);
  }

  // Adjustment modal methods
  openAdjustmentModal(batch: StockBatch): void {
    this.adjustmentBatch = batch;
    this.adjustmentQty = 0;
    this.adjustmentReason = '';
    this.adjustmentType = 'add';
    this.adjustmentFormTouched = false;
    this.adjustmentModalOpen = true;
  }

  closeAdjustmentModal(): void {
    this.adjustmentModalOpen = false;
    this.adjustmentBatch = null;
  }

  saveAdjustment(): void {
    this.adjustmentFormTouched = true;

    if (!this.adjustmentBatch || this.adjustmentQty <= 0 || !this.adjustmentReason.trim()) {
      this.toaster.showWarning('Please fill all required fields');
      return;
    }

    if (this.adjustmentType === 'reduce' && this.adjustmentQty > this.adjustmentBatch.qtyAvailable) {
      this.toaster.showError('Cannot reduce more than available quantity');
      return;
    }

    if (this.adjustmentType === 'damage' && this.adjustmentQty > this.adjustmentBatch.qtyAvailable) {
      this.toaster.showError('Cannot damage more than available quantity');
      return;
    }

    // Apply adjustment
    if (this.adjustmentType === 'add') {
      this.adjustmentBatch.qtyAvailable += this.adjustmentQty;
    } else if (this.adjustmentType === 'reduce') {
      this.adjustmentBatch.qtyAvailable -= this.adjustmentQty;
    } else if (this.adjustmentType === 'damage') {
      this.adjustmentBatch.qtyAvailable -= this.adjustmentQty;
      this.adjustmentBatch.qtyDamaged += this.adjustmentQty;
    }

    this.toaster.showSuccess(`Stock adjusted successfully (${this.adjustmentType})`);
    this.closeAdjustmentModal();
  }

  // Transfer modal methods
  openTransferModal(batch: StockBatch): void {
    this.transferBatch = batch;
    this.transferQty = 0;
    this.transferReason = '';
    this.transferFromLocation = null;
    this.transferToLocation = null;
    this.transferFormTouched = false;
    this.transferModalOpen = true;
  }

  closeTransferModal(): void {
    this.transferModalOpen = false;
    this.transferBatch = null;
  }

  saveTransfer(): void {
    this.transferFormTouched = true;

    if (
      !this.transferBatch ||
      this.transferQty <= 0 ||
      !this.transferFromLocation ||
      !this.transferToLocation ||
      !this.transferReason.trim()
    ) {
      this.toaster.showWarning('Please fill all required fields');
      return;
    }

    if (this.transferQty > this.transferBatch.qtyAvailable) {
      this.toaster.showError('Cannot transfer more than available quantity');
      return;
    }

    if (this.transferFromLocation.id === this.transferToLocation.id) {
      this.toaster.showError('Source and destination must be different');
      return;
    }

    // Apply transfer
    this.transferBatch.qtyAvailable -= this.transferQty;
    this.transferFromLocation.currentQty -= this.transferQty;
    this.transferToLocation.currentQty += this.transferQty;

    this.toaster.showSuccess(
      `Transferred ${this.transferQty} units from ${this.transferFromLocation.name} to ${this.transferToLocation.name}`
    );
    this.closeTransferModal();
  }

  // Bulk actions
  bulkAdjustment(): void {
    const selected = this.selectedBatches;
    if (selected.length === 0) {
      this.toaster.showWarning('Please select at least one batch');
      return;
    }
    this.toaster.showInfo(`Bulk adjustment for ${selected.length} batches (UI only)`);
  }

  bulkTransfer(): void {
    const selected = this.selectedBatches;
    if (selected.length === 0) {
      this.toaster.showWarning('Please select at least one batch');
      return;
    }
    this.toaster.showInfo(`Bulk transfer for ${selected.length} batches (UI only)`);
  }

  // Utility methods
  isExpiringSoon(expiryDate: string): boolean {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 90 && daysUntilExpiry > 0;
  }

  isExpired(expiryDate: string): boolean {
    return new Date(expiryDate) < new Date();
  }

  getExpiryStatus(expiryDate: string): string {
    if (this.isExpired(expiryDate)) return 'Expired';
    if (this.isExpiringSoon(expiryDate)) return 'Expiring Soon';
    return 'Valid';
  }

  getExpiryClass(expiryDate: string): string {
    if (this.isExpired(expiryDate)) return 'badge bg-danger';
    if (this.isExpiringSoon(expiryDate)) return 'badge bg-warning text-dark';
    return 'badge bg-success';
  }
}
