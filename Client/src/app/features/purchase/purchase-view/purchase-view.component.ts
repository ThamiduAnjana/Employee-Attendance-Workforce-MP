import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { routes } from '../../../core/core.index';
import type { GrnLine, GrnStatus, IndustryExtras, PriceGroup } from '../purchase-add/purchase-add.component';

/** Payment history record */
export interface PaymentHistoryItem {
  date: string;
  reference: string;
  amount: number;
  method: string;
  status: string;
}

/** Return record */
export interface PurchaseReturnItem {
  date: string;
  reference: string;
  productName: string;
  qtyReturned: number;
  reason: string;
  status: string;
}

@Component({
  selector: 'app-purchase-view',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './purchase-view.component.html',
  styleUrl: './purchase-view.component.scss',
})
export class PurchaseViewComponent {
  routes = routes;
  purchaseId: string | null = null;

  // ─── GRN Metadata (from purchase-add) ──────────────────────────────────────
  grnNo = 'GRN-001';
  grnDateTime = '2024-02-15T10:30';
  poReferences = ['PO-2024-001'];
  supplierInvoiceNo = 'INV-2024-001';
  supplierInvoiceDate = '2024-02-14';
  supplierName = 'Electro Mart';
  branchName = 'Branch 1';
  warehouseNames = ['WH-01'];
  receivedBy = 'Admin User';
  grnStatus: GrnStatus = 'Approved';
  remarks = 'Stock received in good condition.';

  // ─── Supplier Information ───────────────────────────────────────────────
  supplierCode = 'SUP-001';
  supplierContact = '+94 77 123 4567';
  paymentTerms = 'Credit';
  paymentTermsDays = 30;

  // ─── Pricing Strategy ────────────────────────────────────────────────────
  pricingStrategyName = 'Cost from MRP (Discount)';
  grnPricingMode = 'cost_from_mrp';
  formulaDescription = 'Cost = MRP - (MRP × Discount%)';

  // ─── Product Lines (mock data – load from API) ────────────────────────────
  grnLines: GrnLine[] = [
    {
      productName: 'Product Alpha',
      productCode: 'PC-001',
      sku: 'SKU-001',
      productType: 'Single',
      industryType: 'Electronics',
      qtyOrdered: 100,
      qtyReceived: 100,
      freeQty: 5,
      baseUom: 'pcs',
      altUom: 'BOX',
      conversionFactor: 12,
      batchNo: '',
      lotNo: '',
      manufactureDate: '',
      expiryDate: '',
      serialNumbers: [],
      qualityStatus: 'Pass',
      purchaseCost: 150,
      discountPct: 5,
      discountValue: 0,
      tax: 10,
      landedCost: 0,
      mrp: 175,
      marginPercent: 0,
      priceByGroup: { retail: 175, wholesale: 165, cash: 170 },
      warehouseName: 'WH-01',
      rack: 'A-01',
      zone: 'Normal',
      warehouseSplit: [{ warehouseId: 1, warehouseName: 'WH-01', qty: 100 }],
      batchEnabled: false,
      industryExtras: {},
    },
    {
      productName: 'Product Beta',
      productCode: 'PC-002',
      sku: 'SKU-002',
      productType: 'Single',
      industryType: 'Hardware',
      qtyOrdered: 50,
      qtyReceived: 50,
      freeQty: 0,
      baseUom: 'pcs',
      altUom: '',
      conversionFactor: 1,
      batchNo: 'B001',
      lotNo: 'L001',
      manufactureDate: '2024-01-01',
      expiryDate: '2026-01-01',
      serialNumbers: [],
      qualityStatus: 'Pass',
      purchaseCost: 85,
      discountPct: 0,
      discountValue: 100,
      tax: 5,
      landedCost: 0,
      mrp: 95,
      marginPercent: 0,
      priceByGroup: { retail: 95, wholesale: 90 },
      warehouseName: 'WH-01',
      rack: 'B-02',
      zone: 'Normal',
      warehouseSplit: [],
      batchEnabled: true,
      industryExtras: { length: 2.5, weight: 1.2 },
    },
  ];

  priceGroups: PriceGroup[] = [
    { id: 'retail', name: 'Retail' },
    { id: 'wholesale', name: 'Wholesale' },
    { id: 'cash', name: 'Cash' },
  ];

  // ─── Totals ──────────────────────────────────────────────────────────────
  subTotal = 17750;
  discountTotal = 987.5;
  taxTotal = 1676.25;
  freightCharges = 500;
  otherCharges = 100;
  grandTotal = 19038.75;
  totalQuantity = 150;
  totalLineItems = 2;

  // ─── Quality Control ─────────────────────────────────────────────────────
  inspectedBy = 'QC Inspector';
  inspectionDate = '2024-02-15';
  damageQuantity = 0;
  rejectedQuantity = 0;
  rejectionReason = '';
  returnToSupplier = false;

  // ─── Packaging & Logistics ──────────────────────────────────────────────
  packageType = 'Carton';
  numPackages = 12;
  grossWeight = 250;
  volumeCbm = 2.5;

  // ─── Payment History ─────────────────────────────────────────────────────
  paymentHistory: PaymentHistoryItem[] = [
    { date: '2024-02-16', reference: 'PAY-001', amount: 5000, method: 'Bank Transfer', status: 'Completed' },
    { date: '2024-02-20', reference: 'PAY-002', amount: 5000, method: 'Cheque', status: 'Completed' },
    { date: '2024-02-25', reference: 'PAY-003', amount: 2500, method: 'Cash', status: 'Pending' },
  ];

  // ─── Return Data ─────────────────────────────────────────────────────────
  returnData: PurchaseReturnItem[] = [
    { date: '2024-02-18', reference: 'RET-001', productName: 'Product Alpha', qtyReturned: 2, reason: 'Defective', status: 'Approved' },
  ];

  constructor(private route: ActivatedRoute) {
    this.purchaseId = this.route.snapshot.paramMap.get('id');
    // TODO: Load purchase details from API using this.purchaseId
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

  getLineLandedCost(line: GrnLine): number {
    const sub = this.getLineSubTotal(line);
    const disc = this.getLineDiscount(line);
    const tax = line.tax ?? 0;
    return Math.round((sub - disc + tax) * 100) / 100;
  }

  getLinePriceForGroup(line: GrnLine, groupId: string): number {
    return line.priceByGroup?.[groupId] ?? 0;
  }

  hasPriceGroups(line: GrnLine): boolean {
    return !!(line.priceByGroup && Object.keys(line.priceByGroup).length);
  }

  getIndustryExtra(line: GrnLine, key: keyof IndustryExtras): string | number | undefined {
    return line.industryExtras?.[key];
  }

  getSerialNumbersDisplay(line: GrnLine): string {
    return (line.serialNumbers ?? []).join(', ');
  }

  showBatchExpiryForLine(line: GrnLine): boolean {
    return line.batchEnabled || ['Pharmacy', 'Restaurant'].includes(line.industryType);
  }

  showSerialNumbersForLine(line: GrnLine): boolean {
    return line.productType === 'Serialized' || line.industryType === 'Electronics';
  }

  showPharmacyFields(line: GrnLine): boolean { return line.industryType === 'Pharmacy'; }
  showHardwareFields(line: GrnLine): boolean { return line.industryType === 'Hardware'; }
  showRestaurantFields(line: GrnLine): boolean { return line.industryType === 'Restaurant'; }
  showSparePartsFields(line: GrnLine): boolean { return line.industryType === 'Spare Parts'; }
  showTextileFields(line: GrnLine): boolean { return line.industryType === 'Textile'; }

  get paidTotal(): number {
    return this.paymentHistory
      .filter((p) => p.status === 'Completed')
      .reduce((s, p) => s + p.amount, 0);
  }

  get balanceDue(): number {
    return Math.round((this.grandTotal - this.paidTotal) * 100) / 100;
  }
}
