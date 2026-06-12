import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Sort, MatSortModule } from '@angular/material/sort';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';

import { SidebarService } from '../../../core/core.index';
import { routes } from '../../../core/helpers/routes';
import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { RoleWithPermissions } from '../../../store/permissions/permission.model';
import { PermissionActions } from '../../../store/permissions/permission.actions';
import {
  selectAllRolesWithPermissions,
  selectFilteredRoles,
  selectRolePermissionsLoading,
  selectPermissionsError,
} from '../../../store/permissions/permission.selectors';

declare var bootstrap: any;

@Component({
  selector: 'app-roles-permissions',
  templateUrl: './roles-permissions.component.html',
  styleUrl: './roles-permissions.component.scss',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatSortModule,
    CustomPaginationComponent,
    RouterLink,
  ],
})
export class RolesPermissionsComponent implements OnInit {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private sidebar = inject(SidebarService);

  public routes = routes;

  // Observables from store
  roles$ = this.store.select(selectAllRolesWithPermissions);
  filteredRoles$ = this.store.select(selectFilteredRoles);
  loading$ = this.store.select(selectRolePermissionsLoading);
  error$ = this.store.select(selectPermissionsError);

  // Local state
  tableData: RoleWithPermissions[] = [];
  searchDataValue = '';
  isCollapsed = false;
  initChecked = false;
  row = true;
  filter = false;

  // Modal forms
  addForm!: FormGroup;
  editForm!: FormGroup;

  // Selected role for edit/delete
  selectedRole: RoleWithPermissions | null = null;

  ngOnInit(): void {
    this.initForms();
    this.loadData();

    // Subscribe to filtered roles for local table data
    this.filteredRoles$.subscribe((roles) => {
      this.tableData = [...roles];
      this.row = this.tableData.length > 0;
    });
  }

  private initForms(): void {
    this.addForm = this.fb.group({
      roleName: ['', Validators.required],
    });

    this.editForm = this.fb.group({
      roleName: ['', Validators.required],
    });
  }

  loadData(): void {
    this.store.dispatch(PermissionActions.loadRolesWithPermissions({}));
  }

  // Search functionality
  searchData(value: string): void {
    this.searchDataValue = value.trim().toLowerCase();
    this.store.dispatch(PermissionActions.setFilters({ filters: { search: this.searchDataValue } }));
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

  // Select all rows
  selectAll(checked: boolean): void {
    this.initChecked = !checked;
  }

  // Toggle sidebar collapse
  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  // Toggle filter panel
  openFilter(): void {
    this.filter = !this.filter;
  }

  // Open add modal
  openAddModal(): void {
    this.addForm.reset();
  }

  // Submit add form
  submitAdd(): void {
    if (this.addForm.valid) {
      const formValue = this.addForm.value;

      this.store.dispatch(
        PermissionActions.createRole({
          request: {
            roleName: formValue.roleName,
          },
        })
      );
      this.closeModal('add-units');
    }
  }

  // Open edit modal
  openEditModal(role: RoleWithPermissions): void {
    this.selectedRole = role;
    this.editForm.patchValue({
      roleName: role.roleName,
    });
  }

  // Submit edit form
  submitEdit(): void {
    if (this.editForm.valid && this.selectedRole) {
      const formValue = this.editForm.value;

      this.store.dispatch(
        PermissionActions.updateRole({
          id: this.selectedRole.id,
          request: {
            roleName: formValue.roleName,
          },
        })
      );
      this.closeModal('edit-units');
    }
  }

  // Open delete confirmation
  openDeleteModal(role: RoleWithPermissions): void {
    this.selectedRole = role;
  }

  // Confirm delete
  confirmDelete(): void {
    if (this.selectedRole) {
      this.store.dispatch(PermissionActions.deleteRole({ id: this.selectedRole.id }));
      this.closeModal('delete_modal');
      this.selectedRole = null;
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
    this.loadData();
  }

  // Get permissions count display
  getPermissionsCount(role: RoleWithPermissions): number {
    return role.permissions?.length || 0;
  }

  // Get status display
  getStatus(role: RoleWithPermissions): string {
    return role.isActive !== false ? 'Active' : 'Inactive';
  }
}
