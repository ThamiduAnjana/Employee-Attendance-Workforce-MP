import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';

import { SidebarService } from '../../../core/core.index';
import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { Warehouse } from '../../../store/warehouses/warehouse.model';
import { WarehouseActions } from '../../../store/warehouses/warehouse.actions';
import {
  selectAllWarehouses,
  selectWarehousesLoading,
  selectWarehousesError,
  selectWarehousesPagination,
  selectWarehouseFilters,
  selectSelectedWarehouse,
} from '../../../store/warehouses/warehouse.selectors';

declare var bootstrap: any;

@Component({
  selector: 'app-warehouse',
  templateUrl: './warehouse.component.html',
  styleUrls: ['./warehouse.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatSortModule,
    CustomPaginationComponent
  ]
})
export class WarehouseComponent implements OnInit {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private sidebar = inject(SidebarService);

  // Observables from store
  warehouses$ = this.store.select(selectAllWarehouses);
  loading$ = this.store.select(selectWarehousesLoading);
  error$ = this.store.select(selectWarehousesError);
  pagination$ = this.store.select(selectWarehousesPagination);
  filters$ = this.store.select(selectWarehouseFilters);
  selectedWarehouse$ = this.store.select(selectSelectedWarehouse);

  // Local state
  tableData: Warehouse[] = [];
  searchDataValue = '';
  isCollapsed = false;
  initChecked = false;
  row = true;
  pageSize = 10;
  totalData = 0;

  // Modal forms
  addForm!: FormGroup;
  editForm!: FormGroup;

  // Selected warehouse for edit/delete
  selectedWarehouse: Warehouse | null = null;

  // Status options
  statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
  ];

  ngOnInit(): void {
    this.initForms();
    this.loadWarehouses();

    // Subscribe to warehouses for local table data
    this.warehouses$.subscribe(warehouses => {
      this.tableData = [...warehouses];
      this.row = this.tableData.length > 0;
    });

    // Subscribe to pagination
    this.pagination$.subscribe(pagination => {
      this.totalData = pagination.total;
      this.pageSize = pagination.pageSize;
    });
  }

  private initForms(): void {
    this.addForm = this.fb.group({
      code: [''],
      name: ['', Validators.required],
      address: [''],
      branchId: [''],
      isActive: [true],
    });

    this.editForm = this.fb.group({
      code: [''],
      name: ['', Validators.required],
      address: [''],
      branchId: [''],
      isActive: [true],
    });
  }

  loadWarehouses(): void {
    this.store.dispatch(WarehouseActions.loadWarehouses({ limit: 100 }));
  }

  // Search functionality
  searchData(value: string): void {
    this.searchDataValue = value.trim().toLowerCase();
    this.store.dispatch(WarehouseActions.setFilters({ filters: { search: this.searchDataValue } }));
  }

  // Sorting
  sortData(sort: Sort): void {
    const data = [...this.tableData];
    if (!sort.active || sort.direction === '') {
      return;
    }

    this.tableData = data.sort((a, b) => {
      const aValue = (a as any)[sort.active] || '';
      const bValue = (b as any)[sort.active] || '';
      return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
    });
  }

  // Status filter
  filterByStatus(status: string): void {
    const statusFilter = status as 'active' | 'inactive' | undefined;
    this.store.dispatch(WarehouseActions.setFilters({
      filters: { status: statusFilter || undefined }
    }));
  }

  // Select all rows
  selectAll(checked: boolean): void {
    // Toggle selection state (for UI purposes)
    this.initChecked = !checked;
  }

  // Toggle sidebar collapse
  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  // Open add modal
  openAddModal(): void {
    this.addForm.reset({ isActive: true });
  }

  // Submit add form
  submitAdd(): void {
    if (this.addForm.valid) {
      const formValue = this.addForm.value;
      const warehouse: Partial<Warehouse> = {
        code: formValue.code,
        name: formValue.name,
        address: formValue.address,
        branchId: formValue.branchId,
        status: formValue.isActive ? 'active' : 'inactive',
      };

      this.store.dispatch(WarehouseActions.createWarehouse({ warehouse }));
      this.closeModal('add-warehouse');
    }
  }

  // Open edit modal
  openEditModal(warehouse: Warehouse): void {
    this.selectedWarehouse = warehouse;
    this.editForm.patchValue({
      code: warehouse.code,
      name: warehouse.name,
      address: warehouse.address,
      branchId: warehouse.branchId,
      isActive: warehouse.status === 'active',
    });
  }

  // Submit edit form
  submitEdit(): void {
    if (this.editForm.valid && this.selectedWarehouse) {
      const formValue = this.editForm.value;
      const changes: Partial<Warehouse> = {
        code: formValue.code,
        name: formValue.name,
        address: formValue.address,
        branchId: formValue.branchId,
        status: formValue.isActive ? 'active' : 'inactive',
      };

      this.store.dispatch(WarehouseActions.updateWarehouse({
        id: this.selectedWarehouse.id,
        changes
      }));
      this.closeModal('edit-warehouse');
    }
  }

  // Open delete confirmation
  openDeleteModal(warehouse: Warehouse): void {
    this.selectedWarehouse = warehouse;
  }

  // Confirm delete
  confirmDelete(): void {
    if (this.selectedWarehouse) {
      this.store.dispatch(WarehouseActions.deleteWarehouse({ id: this.selectedWarehouse.id }));
      this.closeModal('delete-modal');
      this.selectedWarehouse = null;
    }
  }

  // Close modal helper
  private closeModal(modalId: string): void {
    const modalElement = document.getElementById(modalId);
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }
  }

  // Refresh data
  refresh(): void {
    this.loadWarehouses();
  }
}
