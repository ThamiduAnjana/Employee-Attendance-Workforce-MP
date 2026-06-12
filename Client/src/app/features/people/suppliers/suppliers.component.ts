import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { routes } from '../../../core/helpers/routes';
import { SidebarService } from '../../../core/service/sidebar/sidebar.service';
import { PaginationService, tablePageSize } from '../../../shared/custom-pagination/pagination.service';
import { MatSelectModule } from '@angular/material/select';
import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SuppliersActions } from '../../../store/suppliers/suppliers.actions';
import { selectAllSuppliers, selectSuppliersLoading, selectSuppliersTotal } from '../../../store/suppliers/suppliers.selectors';
import { Supplier } from '../../../store/suppliers/suppliers.model';

interface SupplierTableRow extends Supplier {
  sNo?: number;
  isSelected?: boolean;
}

@Component({
    selector: 'app-suppliers',
    templateUrl: './suppliers.component.html',
    styleUrls: ['./suppliers.component.scss'],
    imports: [MatSelectModule, CustomPaginationComponent, CommonModule, FormsModule, ReactiveFormsModule, MatSortModule]
})
export class SuppliersComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private sidebar = inject(SidebarService);
  private pagination = inject(PaginationService);
  private destroy$ = new Subject<void>();

  initChecked = false;
  public routes = routes;
  public tableData: SupplierTableRow[] = [];
  public pageSize = 10;
  public serialNumberArray: number[] = [];
  public totalData = 0;
  showFilter = false;
  dataSource!: MatTableDataSource<SupplierTableRow>;
  public searchDataValue = '';
  public row = true;

  // Form for add/edit supplier
  supplierForm!: FormGroup;
  editingSupplier: Supplier | null = null;
  selectedSupplierId: string | null = null;

  // Loading state
  loading$ = this.store.select(selectSuppliersLoading);

  ngOnInit(): void {
    this.initForm();
    this.loadSuppliers();
    this.subscribeToStore();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForm(): void {
    this.supplierForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.email]],
      phone: [''],
      address: [''],
      city: [''],
      country: [''],
      status: [true]
    });
  }

  private loadSuppliers(): void {
    this.store.dispatch(SuppliersActions.loadSuppliers({ limit: this.pageSize }));
  }

  private subscribeToStore(): void {
    this.store.select(selectAllSuppliers).pipe(takeUntil(this.destroy$)).subscribe(suppliers => {
      this.tableData = suppliers.map((s, index) => ({
        ...s,
        sNo: index + 1,
        isSelected: false
      }));
      this.serialNumberArray = this.tableData.map((_, i) => i + 1);
      this.dataSource = new MatTableDataSource<SupplierTableRow>(this.tableData);
      this.row = this.tableData.length > 0;

      this.pagination.calculatePageSize.next({
        totalData: this.tableData.length,
        pageSize: this.pageSize,
        tableData: this.tableData,
        serialNumberArray: this.serialNumberArray,
      });
    });

    this.store.select(selectSuppliersTotal).pipe(takeUntil(this.destroy$)).subscribe(total => {
      this.totalData = total;
    });

    this.pagination.tablePageSize.pipe(takeUntil(this.destroy$)).subscribe((res: tablePageSize) => {
      if (this.router.url === this.routes.suppliers) {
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
    if (this.searchDataValue) {
      this.store.dispatch(SuppliersActions.searchSuppliers({ query: this.searchDataValue }));
    } else {
      this.loadSuppliers();
    }
  }

  public filter = false;
  openFilter(): void {
    this.filter = !this.filter;
  }

  isCollapsed = false;
  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  selectAll(initChecked: boolean): void {
    this.tableData.forEach((f) => {
      f.isSelected = !initChecked;
    });
  }

  // Add Supplier
  onAddSupplier(): void {
    if (this.supplierForm.invalid) return;

    const formValue = this.supplierForm.value;
    const supplier: Partial<Supplier> = {
      name: formValue.name,
      email: formValue.email,
      phone: formValue.phone,
      address: formValue.address,
      city: formValue.city,
      country: formValue.country,
      status: formValue.status ? 'active' : 'inactive'
    };

    this.store.dispatch(SuppliersActions.createSupplier({ supplier }));
    this.resetForm();
  }

  // Edit Supplier
  onEditSupplier(supplier: SupplierTableRow): void {
    this.editingSupplier = supplier;
    this.selectedSupplierId = supplier.id;
    this.supplierForm.patchValue({
      name: supplier.name,
      email: supplier.email,
      phone: supplier.phone,
      address: supplier.address,
      city: supplier.city,
      country: supplier.country,
      status: supplier.status === 'active'
    });
  }

  // Save Edit
  onSaveEdit(): void {
    if (this.supplierForm.invalid || !this.selectedSupplierId) return;

    const formValue = this.supplierForm.value;
    const changes: Partial<Supplier> = {
      name: formValue.name,
      email: formValue.email,
      phone: formValue.phone,
      address: formValue.address,
      city: formValue.city,
      country: formValue.country,
      status: formValue.status ? 'active' : 'inactive'
    };

    this.store.dispatch(SuppliersActions.updateSupplier({
      id: this.selectedSupplierId,
      changes
    }));
    this.resetForm();
  }

  // Delete Supplier
  onDeleteSupplier(supplier: SupplierTableRow): void {
    this.selectedSupplierId = supplier.id;
  }

  confirmDelete(): void {
    if (this.selectedSupplierId) {
      this.store.dispatch(SuppliersActions.deleteSupplier({ id: this.selectedSupplierId }));
      this.selectedSupplierId = null;
    }
  }

  private resetForm(): void {
    this.supplierForm.reset({ status: true });
    this.editingSupplier = null;
    this.selectedSupplierId = null;
  }
}
