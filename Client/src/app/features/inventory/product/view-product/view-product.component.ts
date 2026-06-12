import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { routes } from '../../../../core/core.index';
import Chart from 'chart.js/auto';

/** Batch/lot row for display */
export interface BatchLotRow {
  batchNo: string;
  lotNo: string;
  mfgDate: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
  location: string;
  status: string;
}

/** Pricing row for display */
export interface PricingDisplayRow {
  uom: string;
  location: string;
  priceType: string;
  minQty: number;
  maxQty: number;
  price: number;
}

/** Product log entry */
export interface ProductLogEntry {
  date: string;
  time: string;
  action: string;
  user: string;
  details: string;
}

@Component({
  selector: 'app-view-product',
  templateUrl: './view-product.component.html',
  styleUrl: './view-product.component.scss',
  imports: [RouterLink, CommonModule],
})
export class ViewProductComponent implements AfterViewInit, OnDestroy {
  routes = routes;

  @ViewChild('salesPurchaseChart', { static: false })
  private salesPurchaseChartRef?: ElementRef<HTMLCanvasElement>;
  private salesPurchaseChart?: Chart;

  // Product identity (from add-product–style data)
  productName = 'Steel Rod 2m';
  productId = '';
  SKU = 'SKU-PROD-001';
  barcode = '8901234567890';

  // General (aligned with add-product)
  industryType = 'hardware';
  productType = 'single';
  subName = 'Steel Rod 2 meter';
  hsCode = '7214.20';
  sortName = '';
  category = 'Building Materials';
  brand = 'Generic';
  unit = 'Pcs';
  weight = '2.5';
  rackNo = 'A-12';
  branch = 'Main Branch';
  warehouse = 'Main Warehouse';
  status = 'active';

  // Pharmacy
  storageCondition = '';
  saltComposition = '';
  genericName = '';
  drugType = '';
  mrp = '';

  // Hardware
  partNumber = '';
  compatibilityInfo = '';
  warrantyPeriod = '';
  lengthPrecision = 2;
  lengthRoundingMethod = 'round';

  // Inventory
  openingStock = 20;
  minStockLevel = 0;
  reorderLevel = 15;
  stockValuationMethod = 'FIFO';
  negativeStockAllowed = false;

  // Dashboard (Product behaviour: sales & purchase)
  totalSaleQty = 156;
  totalSales = 12480;
  totalPurchaseQty = 200;
  totalPurchaseCost = 8000;
  profit = 4480;
  profitMarginPct = 35.9;

  // Chart data (sales vs purchase behaviour – mock for display)
  salesVsPurchaseLabels: string[] = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  salesData: number[] = [120, 190, 140, 180, 156, 220];
  purchaseData: number[] = [150, 180, 200, 170, 190, 210];

  // Product History (logs)
  productLogs: ProductLogEntry[] = [
    { date: '2025-02-15', time: '10:30', action: 'Stock In', user: 'Admin', details: 'GRN #GRN-001 – Qty +50' },
    { date: '2025-02-14', time: '14:20', action: 'Sale', user: 'POS', details: 'Invoice #INV-102 – Qty -12' },
    { date: '2025-02-13', time: '09:15', action: 'Stock Adjust', user: 'Admin', details: 'Adjustment – Qty +2' },
    { date: '2025-02-12', time: '16:45', action: 'Sale', user: 'POS', details: 'Invoice #INV-098 – Qty -8' },
    { date: '2025-02-10', time: '11:00', action: 'Stock In', user: 'Admin', details: 'GRN #GRN-099 – Qty +100' },
  ];

  // Batch and Lot
  batchLotRows: BatchLotRow[] = [
    { batchNo: 'BATCH-001', lotNo: 'LOT-2025-01', mfgDate: '2025-01-10', expiryDate: '2027-01-10', quantity: 50, costPrice: 40, location: 'Main', status: 'active' },
    { batchNo: 'BATCH-002', lotNo: 'LOT-2025-02', mfgDate: '2025-02-01', expiryDate: '2027-02-01', quantity: 30, costPrice: 42, location: 'Main', status: 'active' },
  ];

  // Pricing and Cost
  pricingRows: PricingDisplayRow[] = [
    { uom: 'Pcs', location: 'Main', priceType: 'Retail', minQty: 0, maxQty: 0, price: 80 },
    { uom: 'Pcs', location: 'Main', priceType: 'Wholesale', minQty: 10, maxQty: 0, price: 72 },
    { uom: 'Pcs', location: 'Main', priceType: 'Cost', minQty: 0, maxQty: 0, price: 40 },
  ];
  defaultCostPrice = 40;
  taxGroup = 'GST 18%';
  taxType = 'Exclusive';

  ngAfterViewInit(): void {
    this.renderSalesPurchaseChart();
  }

  ngOnDestroy(): void {
    this.salesPurchaseChart?.destroy();
  }

  private renderSalesPurchaseChart(): void {
    const canvas = this.salesPurchaseChartRef?.nativeElement;
    if (!canvas) return;

    // If re-rendering (e.g., hot reload), destroy old chart
    this.salesPurchaseChart?.destroy();

    this.salesPurchaseChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: this.salesVsPurchaseLabels,
        datasets: [
          {
            label: 'Sales',
            data: this.salesData,
            borderColor: '#0d6efd',
            backgroundColor: 'rgba(13, 110, 253, 0.15)',
            tension: 0.35,
            fill: true,
            pointRadius: 3,
            pointHoverRadius: 4,
          },
          {
            label: 'Purchase',
            data: this.purchaseData,
            borderColor: '#198754',
            backgroundColor: 'rgba(25, 135, 84, 0.12)',
            tension: 0.35,
            fill: true,
            pointRadius: 3,
            pointHoverRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
          },
          tooltip: {
            mode: 'index',
            intersect: false,
          },
        },
        interaction: {
          mode: 'index',
          intersect: false,
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0,
            },
          },
        },
      },
    });
  }
}
