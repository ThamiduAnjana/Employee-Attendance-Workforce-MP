import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { SidebarService, routes } from '../../../core/core.index';
import { PaginationService, tablePageSize } from '../../../shared/custom-pagination/pagination.service';
import { MatSelectModule } from '@angular/material/select';
import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomersActions } from '../../../store/customers/customers.actions';
import { selectAllCustomers, selectCustomersLoading, selectCustomersTotal } from '../../../store/customers/customers.selectors';
import { Customer } from '../../../store/customers/customers.model';
import { BsModalRef, BsModalService } from 'ngx-bootstrap/modal';
import { AddCustomerComponent } from './add-customer/add-customer.component';
import { ConfirmDialogService } from '../../../core/service/swal/confirm-dialog.service';
import { ToastersService } from '../../../core/service/toastr/toasters.service';

interface CustomerTableRow extends Customer {
  sNo?: number;
  isSelected?: boolean;
  lastInvDate?: string;
  balance?: number;
  saving?: number;
}

@Component({
    selector: 'app-customers',
    templateUrl: './customers.component.html',
    styleUrls: ['./customers.component.scss'],
    imports: [MatSelectModule, CustomPaginationComponent, CommonModule, FormsModule, ReactiveFormsModule, MatSortModule]
})
export class CustomersComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private router = inject(Router);
  private sidebar = inject(SidebarService);
  private pagination = inject(PaginationService);
  private modalService = inject(BsModalService);
  private confirmDialog = inject(ConfirmDialogService);
  private toastr = inject(ToastersService);
  private destroy$ = new Subject<void>();

  initChecked = false;
  public routes = routes;
  public tableData: CustomerTableRow[] = [];
  private fullTableData: CustomerTableRow[] = [];
  public pageSize = 10;
  public serialNumberArray: number[] = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<CustomerTableRow>;
  public searchDataValue = '';
  public row = true;
  public filter = false;
  isCollapsed = false;

  // Filters
  selectedGroup = '';
  selectedPayTerms = '';
  groupOptions: string[] = ['Retail', 'Wholesale', 'Corporate', 'VIP', 'Standard'];
  payTermsOptions: string[] = ['Cash', 'Net 15', 'Net 30', 'Net 60', 'Custom'];

  // Column visibility (show/hide columns)
  columnOptions: { key: string; label: string }[] = [
    { key: 'firstName', label: 'First Name' },
    { key: 'lastName', label: 'Last Name' },
    { key: 'businessName', label: 'Business' },
    { key: 'mobileNumber', label: 'Mobile' },
    { key: 'customerGroup', label: 'Group' },
    { key: 'lastInvDate', label: 'Last Inv Date' },
    { key: 'payTerms', label: 'Pay Terms' },
    { key: 'balance', label: 'Balance' },
    { key: 'saving', label: 'Saving' },
    { key: 'loyaltyPoints', label: 'Loyalty Point' },
    { key: 'rechargeAmount', label: 'Recharge' },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status' },
  ];
  columnVisibility: Record<string, boolean> = {};

  isColumnVisible(key: string): boolean {
    return this.columnVisibility[key] !== false;
  }

  toggleColumn(key: string): void {
    const next = !this.isColumnVisible(key);
    this.columnVisibility = { ...this.columnVisibility, [key]: next };
  }

  get visibleColumnCount(): number {
    return 2 + this.columnOptions.filter(c => this.isColumnVisible(c.key)).length;
  }

  // Form for add/edit customer
  modalRef?: BsModalRef;

  // Loading state
  loading$ = this.store.select(selectCustomersLoading);

  ngOnInit(): void {
    this.initializeColumnVisibility();
    // this.loadCustomers();
    // this.subscribeToStore();
    this.loadDummyData();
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

  private loadCustomers(): void {
   this.store.dispatch(CustomersActions.loadCustomers({ limit: this.pageSize }));
  }

  private loadDummyData(): void {
    const dummyData = [
      {
        id: '1',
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
      },
      {
        id: '2',
        code: 'CUST002',
        title: 'Mrs.',
        firstName: 'Sarah',
        middleName: 'Elizabeth',
        lastName: 'Johnson',
        mobileNumber: '5552345678',
        customerGroup: 'Wholesale',
        dateOfBirth: '1988-08-22',
        alternateMobileNumber: '5558765432',
        landLineNumber: '2125552345',
        nic: 'NIC234567',
        email: 'sarah.johnson@email.com',
        businessName: 'Johnson Trading',
        addressLine1: '456 Oak Avenue',
        addressLine2: 'Floor 2',
        city: 'Los Angeles',
        suburb: 'Downtown',
        state: 'California',
        zipCode: '90001',
        country: 'United States',
        taxNumber: 'TAX234567',
        tinNumber: 'TIN234567',
        payTerms: 'Net 60',
        rechargeAmount: 10000,
        interestAmount: 1.5,
        customField1: 'Gold Member',
        customField2: 'Bulk Buyer',
        status: 'active',
        avatar: 'assets/img/users/user-48.png',
        createdAt: '2024-02-10',
      },
      {
        id: '3',
        code: 'CUST003',
        title: 'Mr.',
        firstName: 'Robert',
        middleName: 'James',
        lastName: 'Williams',
        mobileNumber: '5553456789',
        customerGroup: 'Corporate',
        dateOfBirth: '1980-03-10',
        alternateMobileNumber: '5557654321',
        landLineNumber: '2125553456',
        nic: 'NIC345678',
        email: 'robert.williams@email.com',
        businessName: 'Williams Corporation',
        addressLine1: '789 Pine Road',
        addressLine2: 'Building A',
        city: 'Chicago',
        suburb: 'Loop',
        state: 'Illinois',
        zipCode: '60601',
        country: 'United States',
        taxNumber: 'TAX345678',
        tinNumber: 'TIN345678',
        payTerms: 'Net 45',
        rechargeAmount: 15000,
        interestAmount: 3.0,
        customField1: 'Enterprise',
        customField2: 'Long-term',
        status: 'active',
        avatar: 'assets/img/users/user-48.png',
        createdAt: '2024-03-05',
      },
      {
        id: '4',
        code: 'CUST004',
        title: 'Ms.',
        firstName: 'Emily',
        middleName: 'Anne',
        lastName: 'Brown',
        mobileNumber: '5554567890',
        customerGroup: 'VIP',
        dateOfBirth: '1992-11-30',
        alternateMobileNumber: '5556543210',
        landLineNumber: '2125554567',
        nic: 'NIC456789',
        email: 'emily.brown@email.com',
        businessName: 'Brown Innovations',
        addressLine1: '321 Elm Street',
        addressLine2: 'Suite 500',
        city: 'Houston',
        suburb: 'Midtown',
        state: 'Texas',
        zipCode: '77001',
        country: 'United States',
        taxNumber: 'TAX456789',
        tinNumber: 'TIN456789',
        payTerms: 'Cash',
        rechargeAmount: 20000,
        interestAmount: 0,
        customField1: 'VIP Member',
        customField2: 'Priority',
        status: 'active',
        avatar: 'assets/img/users/user-48.png',
        createdAt: '2024-04-12',
      },
      {
        id: '5',
        code: 'CUST005',
        title: 'Dr.',
        firstName: 'David',
        middleName: 'Christopher',
        lastName: 'Davis',
        mobileNumber: '5555678901',
        customerGroup: 'Standard',
        dateOfBirth: '1975-07-18',
        alternateMobileNumber: '5555432109',
        landLineNumber: '2125555678',
        nic: 'NIC567890',
        email: 'david.davis@email.com',
        businessName: 'Davis Medical',
        addressLine1: '654 Maple Drive',
        addressLine2: 'Unit 3',
        city: 'Phoenix',
        suburb: 'Central',
        state: 'Arizona',
        zipCode: '85001',
        country: 'United States',
        taxNumber: 'TAX567890',
        tinNumber: 'TIN567890',
        payTerms: 'Net 15',
        rechargeAmount: 8000,
        interestAmount: 2.0,
        customField1: 'Professional',
        customField2: 'Regular',
        status: 'active',
        avatar: 'assets/img/users/user-48.png',
        createdAt: '2024-05-20',
      },
    ];

    this.fullTableData = dummyData.map((c, index) => ({
      ...c,
      sNo: index + 1,
      isSelected: false,
      lastInvDate: '2024-' + String(Math.floor(Math.random() * 12) + 1).padStart(2, '0') + '-' + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0'),
      balance: Math.floor(Math.random() * 50000),
      saving: Math.floor(Math.random() * 10000),
      status: c.status as 'active' | 'inactive',
    }));

    this.applyFilters();
  }

  private applyFilters(): void {
    let filtered = [...this.fullTableData];

    if (this.searchDataValue) {
      const search = this.searchDataValue.toLowerCase();
      filtered = filtered.filter(c =>
        c.firstName?.toLowerCase().includes(search) ||
        c.lastName?.toLowerCase().includes(search) ||
        c.businessName?.toLowerCase().includes(search) ||
        c.email?.toLowerCase().includes(search) ||
        c.mobileNumber?.includes(search)
      );
    }

    if (this.selectedGroup) {
      filtered = filtered.filter(c => c.customerGroup === this.selectedGroup);
    }

    if (this.selectedPayTerms) {
      filtered = filtered.filter(c => c.payTerms === this.selectedPayTerms);
    }

    this.tableData = filtered;
    this.serialNumberArray = this.tableData.map((_, i) => i + 1);
    this.dataSource = new MatTableDataSource<CustomerTableRow>(this.tableData);
    this.row = this.tableData.length > 0;
    this.totalData = this.tableData.length;

    this.pagination.calculatePageSize.next({
      totalData: this.tableData.length,
      pageSize: this.pageSize,
      tableData: this.tableData,
      serialNumberArray: this.serialNumberArray,
    });
  }

  private subscribeToStore(): void {
    this.store.select(selectAllCustomers).pipe(takeUntil(this.destroy$)).subscribe(customers => {
      this.fullTableData = customers.map((c, index) => ({
        ...c,
        sNo: index + 1,
        isSelected: false,
        lastInvDate: '2024-' + String(Math.floor(Math.random() * 12) + 1).padStart(2, '0') + '-' + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0'),
        balance: Math.floor(Math.random() * 50000),
        saving: Math.floor(Math.random() * 10000),
        status: c.status as 'active' | 'inactive',
      }));
      this.applyFilters();
    });

    this.store.select(selectCustomersTotal).pipe(takeUntil(this.destroy$)).subscribe(total => {
      this.totalData = total;
    });

    this.pagination.tablePageSize.pipe(takeUntil(this.destroy$)).subscribe((res: tablePageSize) => {
      if (this.router.url === this.routes.customers) {
        this.pageSize = res.pageSize;
      }
    });
  }

  public sortData(sort: Sort): void {
    const data = this.tableData.slice();
    if (!sort.active || sort.direction === '') {
      this.tableData = data;
    } else {
      this.tableData = data.sort((a, b) => {
        const aValue = (a as never)[sort.active];
        const bValue = (b as never)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  public searchData(value: string): void {
    this.searchDataValue = value.trim().toLowerCase();
    this.applyFilters();
  }

  public setFilter(filterType: string, value: string): void {
    if (filterType === 'group') {
      this.selectedGroup = this.selectedGroup === value ? '' : value;
    } else if (filterType === 'payTerms') {
      this.selectedPayTerms = this.selectedPayTerms === value ? '' : value;
    }
    this.applyFilters();
  }

  openFilter(): void {
    this.filter = !this.filter;
  }

  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  selectAll(initChecked: boolean): void {
    this.tableData.forEach((f) => {
      f.isSelected = !initChecked;
    });
  }

  // Open Add Customer Modal
  addCustomer(): void {
    const initialState = { isEditMode: false };
    this.modalRef = this.modalService.show(AddCustomerComponent, {
      initialState,
      class: 'modal-lg',
      backdrop: 'static',
      keyboard: false,
    });
  }

  // Open Edit Customer Modal
  onEditCustomer(customer: CustomerTableRow): void {
    const initialState = { isEditMode: true, customerData: customer };
    this.modalRef = this.modalService.show(AddCustomerComponent, {
      initialState,
      class: 'modal-lg',
      backdrop: 'static',
      keyboard: false,
    });
  }

  // Delete Customer
  onDeleteCustomer(customer: CustomerTableRow): void {
    this.confirmDialog.confirmDelete().then((result) => {
      if (result) {
        this.store.dispatch(CustomersActions.deleteCustomer({ id: customer.id }));
      }
    });
  }

  // Helper to get full name for display
  getFullName(customer: CustomerTableRow): string {
    return [customer.title, customer.firstName, customer.middleName, customer.lastName]
      .filter(Boolean)
      .join(' ');
  }

  // Navigate to customer view page
  viewCustomer(customer: CustomerTableRow): void {
    this.router.navigate(['/people/customers', customer.id]);
  }
}
