import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ToastersService, SidebarService, routes } from '../../../../../core/core.index';
import { Subject, takeUntil } from 'rxjs';

export type DiscountStatus = 'draft' | 'active' | 'disabled' | 'expired';

export interface DiscountListItem {
  id: string;
  sNo: number;
  name: string;
  type: 'percentage' | 'fixed';
  value: number;
  valueDisplay: string;
  appliesTo: string;
  customerGroups: string;
  dateRange: string;
  status: DiscountStatus;
  isSelected?: boolean;
}

@Component({
  selector: 'app-list-product-discount',
  imports: [CommonModule, FormsModule, RouterLink, MatSortModule],
  templateUrl: './list-product-discount.component.html',
  styleUrl: './list-product-discount.component.scss',
})
export class ListProductDiscountComponent implements OnInit, OnDestroy {
  private toaster = inject(ToastersService);
  private sidebar = inject(SidebarService);
  private destroy$ = new Subject<void>();
  public routes = routes;

  initChecked = false;
  isCollapsed = false;
  showFilter = false;
  row = true;

  /** Dummy data: in-memory list (no API) */
  fullDiscounts: DiscountListItem[] = [
    {
      id: '1',
      sNo: 1,
      name: 'VIP Discount',
      type: 'percentage',
      value: 5,
      valueDisplay: '5%',
      appliesTo: 'Product',
      customerGroups: 'VIP',
      dateRange: '01-Jan-2026 - 31-Jan-2026',
      status: 'active',
      isSelected: false,
    },
    {
      id: '2',
      sNo: 2,
      name: 'Seasonal Sale',
      type: 'fixed',
      value: 50,
      valueDisplay: 'Rs.50',
      appliesTo: 'Invoice',
      customerGroups: 'Retail',
      dateRange: '—',
      status: 'draft',
      isSelected: false,
    },
    {
      id: '3',
      sNo: 3,
      name: 'Wholesale 10%',
      type: 'percentage',
      value: 10,
      valueDisplay: '10%',
      appliesTo: 'Product Category',
      customerGroups: 'Wholesale, Corporate',
      dateRange: '01-Jan-2026 - 31-Dec-2026',
      status: 'active',
      isSelected: false,
    },
    {
      id: '4',
      sNo: 4,
      name: 'Weekend Special',
      type: 'percentage',
      value: 15,
      valueDisplay: '15%',
      appliesTo: 'Product',
      customerGroups: 'Retail, VIP',
      dateRange: '01-Feb-2026 - 28-Feb-2026',
      status: 'expired',
      isSelected: false,
    },
  ];

  discounts: DiscountListItem[] = [];
  dataSource!: MatTableDataSource<DiscountListItem>;
  searchValue = '';
  serialNumberArray: Array<number> = [];
  totalData = 0;

  // Filters
  selectedStatus: DiscountStatus | '' = '';
  selectedType: 'percentage' | 'fixed' | '' = '';
  selectedAppliesTo: string = '';

  appliesToOptions: string[] = ['Product', 'Product Category', 'Invoice'];
  statusOptions: { value: DiscountStatus; label: string }[] = [
    { value: 'draft', label: 'Draft' },
    { value: 'active', label: 'Active' },
    { value: 'disabled', label: 'Disabled' },
    { value: 'expired', label: 'Expired' },
  ];
  typeOptions: { value: 'percentage' | 'fixed'; label: string }[] = [
    { value: 'percentage', label: 'Percentage' },
    { value: 'fixed', label: 'Fixed Amount' },
  ];

  // Column visibility
  columnOptions: { key: string; label: string }[] = [
    { key: 'name', label: 'Name' },
    { key: 'type', label: 'Type' },
    { key: 'value', label: 'Value' },
    { key: 'appliesTo', label: 'Applies To' },
    { key: 'customerGroups', label: 'Customer Groups' },
    { key: 'dateRange', label: 'Date Range' },
    { key: 'status', label: 'Status' },
  ];
  columnVisibility: Record<string, boolean> = {};

  get visibleColumnCount(): number {
    return 2 + this.columnOptions.filter(c => this.isColumnVisible(c.key)).length;
  }

  ngOnInit(): void {
    this.initializeColumnVisibility();
    this.applyFilters();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeColumnVisibility(): void {
    this.columnOptions.forEach(col => {
      this.columnVisibility[col.key] = true;
    });
  }

  isColumnVisible(key: string): boolean {
    return this.columnVisibility[key] !== false;
  }

  toggleColumn(key: string): void {
    const next = !this.isColumnVisible(key);
    this.columnVisibility = { ...this.columnVisibility, [key]: next };
  }

  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  setFilter(filterName: 'status' | 'type' | 'appliesTo', value: string): void {
    if (filterName === 'status') this.selectedStatus = value as DiscountStatus | '';
    if (filterName === 'type') this.selectedType = value as 'percentage' | 'fixed' | '';
    if (filterName === 'appliesTo') this.selectedAppliesTo = value;
    this.applyFilters();
  }

  private applyFilters(): void {
    let list = this.fullDiscounts.slice();

    if (this.selectedStatus) {
      list = list.filter(d => d.status === this.selectedStatus);
    }
    if (this.selectedType) {
      list = list.filter(d => d.type === this.selectedType);
    }
    if (this.selectedAppliesTo) {
      list = list.filter(d => d.appliesTo === this.selectedAppliesTo);
    }

    this.discounts = list;
    this.totalData = this.discounts.length;
    this.serialNumberArray = this.discounts.map((_, i) => i + 1);
    this.dataSource = new MatTableDataSource<DiscountListItem>(this.discounts);
    this.row = this.discounts.length > 0;
  }

  searchData(value: string): void {
    this.searchValue = value.trim().toLowerCase();
    this.applyFilters();
  }

  get filteredDiscounts(): DiscountListItem[] {
    if (!this.searchValue) return this.discounts;
    return this.discounts.filter(
      (d) =>
        d.name.toLowerCase().includes(this.searchValue) ||
        d.appliesTo.toLowerCase().includes(this.searchValue) ||
        d.customerGroups.toLowerCase().includes(this.searchValue) ||
        d.status.toLowerCase().includes(this.searchValue)
    );
  }

  statusClass(status: DiscountStatus): string {
    switch (status) {
      case 'active':
        return 'badge bg-success';
      case 'draft':
        return 'badge bg-secondary';
      case 'disabled':
        return 'badge bg-warning text-dark';
      case 'expired':
        return 'badge bg-danger';
      default:
        return 'badge bg-secondary';
    }
  }

  selectAll(initChecked: boolean): void {
    if (!initChecked) {
      this.filteredDiscounts.forEach((f) => {
        f.isSelected = true;
      });
    } else {
      this.filteredDiscounts.forEach((f) => {
        f.isSelected = false;
      });
    }
  }

  editDiscount(d: DiscountListItem): void {
    this.toaster.showInfo(`Edit discount: ${d.name} (UI only – no API).`);
  }

  toggleEnable(d: DiscountListItem): void {
    const nextStatus = d.status === 'active' ? 'disabled' : 'active';
    d.status = nextStatus;
    this.toaster.showSuccess(
      `Discount "${d.name}" is now ${nextStatus === 'active' ? 'enabled' : 'disabled'}.`
    );
  }

  deleteDiscount(d: DiscountListItem): void {
    const confirmed = window.confirm(`Delete discount "${d.name}"?`);
    if (!confirmed) return;
    this.fullDiscounts = this.fullDiscounts.filter((x) => x.id !== d.id);
    this.applyFilters();
    this.toaster.showSuccess(`Discount "${d.name}" deleted.`);
  }

  public sortData(sort: Sort): void {
    const data = this.discounts.slice();
    if (!sort.active || sort.direction === '') {
      this.discounts = data;
    } else {
      this.discounts = data.sort((a, b) => {
        const aValue = (a as never)[sort.active];
        const bValue = (b as never)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  refreshDiscounts(): void {
    this.initializeColumnVisibility();
    this.selectedStatus = '';
    this.selectedType = '';
    this.selectedAppliesTo = '';
    this.searchValue = '';
    this.applyFilters();
    this.toaster.showSuccess('Discount list refreshed.');
  }
}
