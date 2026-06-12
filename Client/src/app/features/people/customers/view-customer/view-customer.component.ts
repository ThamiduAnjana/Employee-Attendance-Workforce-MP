import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { routes } from '../../../../core/core.index';
import { PaginationService } from '../../../../shared/custom-pagination/pagination.service';
import type { tablePageSize } from '../../../../shared/custom-pagination/pagination.service';
import { CustomPaginationComponent } from '../../../../shared/custom-pagination/custom-pagination.component';

interface CustomerDetails {
  // Basic Details
  title: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  mobileNumber: string;
  customerGroup: string;

  // Location / Contact
  dateOfBirth?: string;
  alternateMobileNumber?: string;
  landLineNumber?: string;
  nic?: string;
  email: string;
  businessName?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  suburb?: string;
  state: string;
  zipCode: string;
  country: string;

  // Additional Info
  taxNumber?: string;
  tinNumber?: string;
  payTerms?: string;
  rechargeAmount?: number;
  interestAmount?: number;
  customField1?: string;
  customField2?: string;

  // Calculated / extra fields for dashboard
  code: string;
  status: 'active' | 'inactive';
  avatar?: string;
  createdAt?: string;
  lastInvoiceDate?: string;
  balance?: number;
  saving?: number;
  loyaltyPoints?: number;
}

interface InvoiceRow {
  invoiceNo: string;
  date: string;
  dueDate: string;
  status: 'Paid' | 'Partially Paid' | 'Pending' | 'Overdue';
  total: number;
  paid: number;
  balance: number;
  branch?: string;
}

interface PaymentRow {
  receiptNo: string;
  date: string;
  method: string;
  reference: string;
  amount: number;
  branch?: string;
}

interface ReturnRow {
  returnNo: string;
  date: string;
  invoiceNo: string;
  reason: string;
  amount: number;
}

interface SavingRow {
  date: string;
  type: 'Deposit' | 'Withdraw';
  reference: string;
  amount: number;
  balanceAfter: number;
}

interface RefundRow {
  refundNo: string;
  date: string;
  invoiceNo: string;
  method: string;
  amount: number;
}

interface PointHistoryRow {
  date: string;
  reference: string;
  type: 'Earned' | 'Redeemed';
  points: number;
  balanceAfter: number;
}

interface CustomerTimelineEntry {
  date: string;
  time: string;
  type: 'Created' | 'Invoice' | 'Payment' | 'Return' | 'Refund' | 'Note' | 'Update';
  user: string;
  description: string;
}

@Component({
  selector: 'app-view-customer',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, CustomPaginationComponent],
  templateUrl: './view-customer.component.html',
  styleUrl: './view-customer.component.scss',
})
export class ViewCustomerComponent implements OnInit, OnDestroy {
  private pagination = inject(PaginationService);
  private destroy$ = new Subject<void>();

  routes = routes;

  // Filters (shared across tables)
  searchKeyword = '';
  selectedBranch = '';
  sortByLabel = 'Last 7 Days';
  branchOptions: string[] = ['Main Branch', 'North Branch', 'South Branch'];
  sortByOptions: string[] = ['Recently Added', 'Ascending', 'Descending', 'Last Month', 'Last 7 Days'];

  // Pagination state (driven by PaginationService for active tab)
  activeTabId = 'invoices';
  pageSize = 10;
  skip = 0;
  limit = 10;
  totalData = 0;
  serialNumberArray: number[] = [];

  // Dummy customer data (aligned with AddCustomerComponent form model)
  customer: CustomerDetails = {
    code: 'CUST001',
    title: 'Mr.',
    firstName: 'John',
    middleName: 'Michael',
    lastName: 'Smith',
    mobileNumber: '5551234567',
    customerGroup: 'Retail',
    dateOfBirth: '1985-05-15',
    alternateMobileNumber: '5559876543',
    landLineNumber: '2125551234',
    nic: 'NIC123456',
    email: 'john.smith@email.com',
    businessName: 'Smith Enterprises',
    addressLine1: '123 Main Street',
    addressLine2: 'Suite 100',
    city: 'New York',
    suburb: 'Manhattan',
    state: 'New York',
    zipCode: '10001',
    country: 'United States',
    taxNumber: 'TAX123456',
    tinNumber: 'TIN123456',
    payTerms: 'Net 30',
    rechargeAmount: 5000,
    interestAmount: 2.5,
    customField1: 'Premium Member',
    customField2: 'Preferred',
    status: 'active',
    avatar: 'assets/img/users/user-48.png',
    createdAt: '2024-01-15',
    lastInvoiceDate: '2024-06-10',
    balance: 18500,
    saving: 7500,
    loyaltyPoints: 3200,
  };

  // Dashboard aggregates (dummy)
  totalInvoices = 24;
  totalInvoiceValue = 185000;
  totalPaid = 166500;
  outstandingBalance = 18500;
  totalReturns = 3;
  totalReturnValue = 8500;
  totalSavings = 7500;
  totalRefunds = 2500;

  // Invoices tab
  invoices: InvoiceRow[] = [
    {
      invoiceNo: 'INV-2024-001',
      date: '2024-06-10',
      dueDate: '2024-07-10',
      status: 'Pending',
      total: 12500,
      paid: 10000,
      balance: 2500,
      branch: 'Main Branch',
    },
    {
      invoiceNo: 'INV-2024-002',
      date: '2024-05-28',
      dueDate: '2024-06-27',
      status: 'Paid',
      total: 18500,
      paid: 18500,
      balance: 0,
      branch: 'Main Branch',
    },
    {
      invoiceNo: 'INV-2024-003',
      date: '2024-05-12',
      dueDate: '2024-06-11',
      status: 'Overdue',
      total: 9000,
      paid: 0,
      balance: 9000,
      branch: 'North Branch',
    },
  ];

  // Payments tab
  payments: PaymentRow[] = [
    {
      receiptNo: 'RCPT-1001',
      date: '2024-06-05',
      method: 'Cash',
      reference: 'Front desk POS',
      amount: 5000,
      branch: 'Main Branch',
    },
    {
      receiptNo: 'RCPT-1002',
      date: '2024-05-30',
      method: 'Card',
      reference: 'VISA **** 4521',
      amount: 7500,
      branch: 'Main Branch',
    },
    {
      receiptNo: 'RCPT-1003',
      date: '2024-05-20',
      method: 'Bank Transfer',
      reference: 'TRX-REF-9087',
      amount: 4000,
      branch: 'South Branch',
    },
  ];

  // Returns tab
  returns: ReturnRow[] = [
    {
      returnNo: 'RET-3001',
      date: '2024-04-18',
      invoiceNo: 'INV-2024-010',
      reason: 'Damaged item',
      amount: 2500,
    },
    {
      returnNo: 'RET-3002',
      date: '2024-03-02',
      invoiceNo: 'INV-2024-006',
      reason: 'Wrong size',
      amount: 1500,
    },
  ];

  // Saving tab
  savings: SavingRow[] = [
    {
      date: '2024-06-01',
      type: 'Deposit',
      reference: 'Top-up at counter',
      amount: 3000,
      balanceAfter: 7500,
    },
    {
      date: '2024-05-10',
      type: 'Deposit',
      reference: 'Invoice discount transfer',
      amount: 2000,
      balanceAfter: 4500,
    },
    {
      date: '2024-04-15',
      type: 'Withdraw',
      reference: 'Used on invoice INV-2024-004',
      amount: 1000,
      balanceAfter: 2500,
    },
  ];

  // Refund tab
  refunds: RefundRow[] = [
    {
      refundNo: 'RFD-5001',
      date: '2024-04-20',
      invoiceNo: 'INV-2024-010',
      method: 'Cash',
      amount: 1000,
    },
    {
      refundNo: 'RFD-5002',
      date: '2024-02-28',
      invoiceNo: 'INV-2024-003',
      method: 'Card',
      amount: 1500,
    },
  ];

  // Points tab
  pointsHistory: PointHistoryRow[] = [
    {
      date: '2024-06-10',
      reference: 'Invoice INV-2024-001',
      type: 'Earned',
      points: 250,
      balanceAfter: 3200,
    },
    {
      date: '2024-05-15',
      reference: 'Redeemed at POS',
      type: 'Redeemed',
      points: 500,
      balanceAfter: 2950,
    },
    {
      date: '2024-04-30',
      reference: 'Invoice INV-2024-007',
      type: 'Earned',
      points: 300,
      balanceAfter: 3450,
    },
  ];

  // History tab – timeline of customer activity
  timeline: CustomerTimelineEntry[] = [
    {
      date: '2024-01-15',
      time: '10:32',
      type: 'Created',
      user: 'Admin',
      description: 'Customer profile created.',
    },
    {
      date: '2024-02-10',
      time: '14:18',
      type: 'Invoice',
      user: 'Front Desk',
      description: 'Invoice INV-2024-002 created (total 18,500).',
    },
    {
      date: '2024-03-01',
      time: '09:45',
      type: 'Payment',
      user: 'Front Desk',
      description: 'Payment RCPT-1002 recorded via card.',
    },
    {
      date: '2024-04-18',
      time: '16:05',
      type: 'Return',
      user: 'Front Desk',
      description: 'Return RET-3001 processed (damaged item).',
    },
    {
      date: '2024-04-20',
      time: '16:25',
      type: 'Refund',
      user: 'Front Desk',
      description: 'Refund RFD-5001 issued in cash.',
    },
    {
      date: '2024-05-01',
      time: '11:10',
      type: 'Update',
      user: 'Admin',
      description: 'Updated address and contact info.',
    },
  ];

  get fullName(): string {
    const { title, firstName, middleName, lastName } = this.customer;
    return [title, firstName, middleName, lastName].filter(Boolean).join(' ');
  }

  ngOnInit(): void {
    this.pagination.tablePageSize
      .pipe(takeUntil(this.destroy$))
      .subscribe((res: tablePageSize) => {
        this.pageSize = res.pageSize;
        this.skip = res.skip;
        this.limit = res.limit;
      });
    this.applyPaginationForCurrentTab();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setActiveTab(tabId: string): void {
    this.activeTabId = tabId;
    this.applyPaginationForCurrentTab();
  }

  searchData(value: string): void {
    this.searchKeyword = (value || '').trim().toLowerCase();
    this.applyPaginationForCurrentTab();
  }

  setFilterBranch(branch: string): void {
    this.selectedBranch = branch;
    this.applyPaginationForCurrentTab();
  }

  setSortBy(option: string): void {
    this.sortByLabel = option;
    this.applyPaginationForCurrentTab();
  }

  private getFilteredInvoices(): InvoiceRow[] {
    let list = this.invoices.filter((row) => {
      const matchKeyword =
        !this.searchKeyword ||
        [row.invoiceNo, row.date, row.status].some((v) =>
          String(v).toLowerCase().includes(this.searchKeyword)
        );
      const matchBranch =
        !this.selectedBranch || (row.branch && row.branch === this.selectedBranch);
      return matchKeyword && matchBranch;
    });
    return this.sortByDate(list, (r) => r.date);
  }

  private getFilteredPayments(): PaymentRow[] {
    let list = this.payments.filter((row) => {
      const matchKeyword =
        !this.searchKeyword ||
        [row.receiptNo, row.date, row.method, row.reference].some((v) =>
          String(v).toLowerCase().includes(this.searchKeyword)
        );
      const matchBranch =
        !this.selectedBranch || (row.branch && row.branch === this.selectedBranch);
      return matchKeyword && matchBranch;
    });
    return this.sortByDate(list, (r) => r.date);
  }

  private getFilteredReturns(): ReturnRow[] {
    let list = this.returns.filter((row) => {
      const matchKeyword =
        !this.searchKeyword ||
        [row.returnNo, row.date, row.invoiceNo, row.reason].some((v) =>
          String(v).toLowerCase().includes(this.searchKeyword)
        );
      return matchKeyword;
    });
    return this.sortByDate(list, (r) => r.date);
  }

  private getFilteredSavings(): SavingRow[] {
    let list = this.savings.filter((row) => {
      const matchKeyword =
        !this.searchKeyword ||
        [row.date, row.type, row.reference].some((v) =>
          String(v).toLowerCase().includes(this.searchKeyword)
        );
      return matchKeyword;
    });
    return this.sortByDate(list, (r) => r.date);
  }

  private getFilteredRefunds(): RefundRow[] {
    let list = this.refunds.filter((row) => {
      const matchKeyword =
        !this.searchKeyword ||
        [row.refundNo, row.date, row.invoiceNo, row.method].some((v) =>
          String(v).toLowerCase().includes(this.searchKeyword)
        );
      return matchKeyword;
    });
    return this.sortByDate(list, (r) => r.date);
  }

  private getFilteredPoints(): PointHistoryRow[] {
    let list = this.pointsHistory.filter((row) => {
      const matchKeyword =
        !this.searchKeyword ||
        [row.date, row.reference, row.type].some((v) =>
          String(v).toLowerCase().includes(this.searchKeyword)
        );
      return matchKeyword;
    });
    return this.sortByDate(list, (r) => r.date);
  }

  private getFilteredTimeline(): CustomerTimelineEntry[] {
    let list = this.timeline.filter((row) => {
      const matchKeyword =
        !this.searchKeyword ||
        [row.date, row.type, row.user, row.description].some((v) =>
          String(v).toLowerCase().includes(this.searchKeyword)
        );
      return matchKeyword;
    });
    return this.sortByDate(list, (r) => r.date + r.time);
  }

  private sortByDate<T>(list: T[], getDate: (r: T) => string): T[] {
    const copy = [...list];
    const desc = this.sortByLabel === 'Last 7 Days' || this.sortByLabel === 'Recently Added' || this.sortByLabel === 'Descending';
    copy.sort((a, b) => {
      const d1 = getDate(a);
      const d2 = getDate(b);
      return desc ? (d2 < d1 ? -1 : d2 > d1 ? 1 : 0) : (d1 < d2 ? -1 : d1 > d2 ? 1 : 0);
    });
    return copy;
  }

  private getFilteredDataForTab(): { data: unknown[]; serialNumbers: number[] } {
    let data: unknown[] = [];
    switch (this.activeTabId) {
      case 'invoices':
        data = this.getFilteredInvoices();
        break;
      case 'payments':
        data = this.getFilteredPayments();
        break;
      case 'returns':
        data = this.getFilteredReturns();
        break;
      case 'saving':
        data = this.getFilteredSavings();
        break;
      case 'refund':
        data = this.getFilteredRefunds();
        break;
      case 'points':
        data = this.getFilteredPoints();
        break;
      case 'history':
        data = this.getFilteredTimeline();
        break;
      case 'dashboard':
      case 'details':
      default:
        data = [];
    }
    const serialNumberArray = data.map((_, i) => i + 1);
    return { data, serialNumbers: serialNumberArray };
  }

  applyPaginationForCurrentTab(): void {
    const { data, serialNumbers } = this.getFilteredDataForTab();
    this.totalData = data.length;
    this.serialNumberArray = serialNumbers;
    this.skip = 0;
    this.limit = this.pageSize;
    this.pagination.calculatePageSize.next({
      totalData: this.totalData,
      pageSize: this.pageSize,
      tableData: data,
      serialNumberArray: this.serialNumberArray,
    });
    this.pagination.changePagesize.next({ pageSize: this.pageSize });
  }

  getDisplayedInvoices(): InvoiceRow[] {
    if (this.activeTabId !== 'invoices') return [];
    const list = this.getFilteredInvoices();
    return list.slice(this.skip, this.limit);
  }

  getDisplayedPayments(): PaymentRow[] {
    if (this.activeTabId !== 'payments') return [];
    const list = this.getFilteredPayments();
    return list.slice(this.skip, this.limit);
  }

  getDisplayedReturns(): ReturnRow[] {
    if (this.activeTabId !== 'returns') return [];
    const list = this.getFilteredReturns();
    return list.slice(this.skip, this.limit);
  }

  getDisplayedSavings(): SavingRow[] {
    if (this.activeTabId !== 'saving') return [];
    const list = this.getFilteredSavings();
    return list.slice(this.skip, this.limit);
  }

  getDisplayedRefunds(): RefundRow[] {
    if (this.activeTabId !== 'refund') return [];
    const list = this.getFilteredRefunds();
    return list.slice(this.skip, this.limit);
  }

  getDisplayedPoints(): PointHistoryRow[] {
    if (this.activeTabId !== 'points') return [];
    const list = this.getFilteredPoints();
    return list.slice(this.skip, this.limit);
  }

  getDisplayedTimeline(): CustomerTimelineEntry[] {
    if (this.activeTabId !== 'history') return [];
    const list = this.getFilteredTimeline();
    return list.slice(this.skip, this.limit);
  }
}
