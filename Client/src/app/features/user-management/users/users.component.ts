import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Sort, MatSortModule } from '@angular/material/sort';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';

import { SidebarService } from '../../../core/core.index';
import { CustomPaginationComponent } from '../../../shared/custom-pagination/custom-pagination.component';
import { User } from '../../../store/users/user.model';
import { UserActions } from '../../../store/users/user.actions';
import { RoleActions } from '../../../store/roles/role.actions';
import {
  selectAllUsers,
  selectUsersLoading,
  selectUsersError,
  selectFilteredUsers,
} from '../../../store/users/user.selectors';
import { selectAllRoles } from '../../../store/roles/role.selectors';

declare var bootstrap: any;

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrl: './users.component.scss',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatSelectModule,
    MatSortModule,
    CustomPaginationComponent,
  ],
})
export class UsersComponent implements OnInit {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private sidebar = inject(SidebarService);

  // Observables from store
  users$ = this.store.select(selectAllUsers);
  filteredUsers$ = this.store.select(selectFilteredUsers);
  loading$ = this.store.select(selectUsersLoading);
  error$ = this.store.select(selectUsersError);
  roles$ = this.store.select(selectAllRoles);

  // Local state
  tableData: User[] = [];
  searchDataValue = '';
  isCollapsed = false;
  initChecked = false;
  row = true;
  filter = false;

  // Modal forms
  addForm!: FormGroup;
  editForm!: FormGroup;

  // Selected user for edit/delete
  selectedUser: User | null = null;

  // Password visibility toggles
  password: boolean[] = [false, false, false, false, false];

  ngOnInit(): void {
    this.initForms();
    this.loadData();

    // Subscribe to filtered users for local table data
    this.filteredUsers$.subscribe((users) => {
      this.tableData = [...users];
      this.row = this.tableData.length > 0;
    });
  }

  private initForms(): void {
    this.addForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      pin: [''],
      roleIds: [[]],
      isActive: [true],
    });

    this.editForm = this.fb.group({
      username: ['', Validators.required],
      password: [''],
      confirmPassword: [''],
      pin: [''],
      roleIds: [[]],
      isActive: [true],
    });
  }

  loadData(): void {
    this.store.dispatch(UserActions.loadUsers({ limit: 100 }));
    this.store.dispatch(RoleActions.loadRoles({ limit: 100 }));
  }

  // Search functionality
  searchData(value: string): void {
    this.searchDataValue = value.trim().toLowerCase();
    this.store.dispatch(UserActions.setFilters({ filters: { search: this.searchDataValue } }));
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
    this.store.dispatch(
      UserActions.setFilters({
        filters: { status: statusFilter || undefined },
      })
    );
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

  // Toggle password visibility
  togglePassword(index: number): void {
    this.password[index] = !this.password[index];
  }

  // Open add modal
  openAddModal(): void {
    this.addForm.reset({ isActive: true, roleIds: [] });
  }

  // Submit add form
  submitAdd(): void {
    if (this.addForm.valid) {
      const formValue = this.addForm.value;

      // Validate passwords match
      if (formValue.password !== formValue.confirmPassword) {
        return;
      }

      const user = {
        username: formValue.username,
        password: formValue.password,
        pin: formValue.pin || undefined,
        isActive: formValue.isActive,
        roleIds: formValue.roleIds || [],
      };

      this.store.dispatch(UserActions.createUser({ user }));
      this.closeModal('add-units');
    }
  }

  // Open edit modal
  openEditModal(user: User): void {
    this.selectedUser = user;
    this.editForm.patchValue({
      username: user.username,
      password: '',
      confirmPassword: '',
      pin: '',
      roleIds: [], // Would need role IDs from backend
      isActive: user.isActive,
    });
  }

  // Submit edit form
  submitEdit(): void {
    if (this.editForm.valid && this.selectedUser) {
      const formValue = this.editForm.value;

      // Validate passwords match if provided
      if (formValue.password && formValue.password !== formValue.confirmPassword) {
        return;
      }

      const changes: any = {
        username: formValue.username,
        isActive: formValue.isActive,
      };

      if (formValue.password) {
        changes.password = formValue.password;
      }

      if (formValue.pin) {
        changes.pin = formValue.pin;
      }

      if (formValue.roleIds?.length > 0) {
        changes.roleIds = formValue.roleIds;
      }

      this.store.dispatch(
        UserActions.updateUser({
          id: this.selectedUser.id,
          changes,
        })
      );
      this.closeModal('edit-units');
    }
  }

  // Open delete confirmation
  openDeleteModal(user: User): void {
    this.selectedUser = user;
  }

  // Confirm delete
  confirmDelete(): void {
    if (this.selectedUser) {
      this.store.dispatch(UserActions.deleteUser({ id: this.selectedUser.id }));
      this.closeModal('delete-modal');
      this.selectedUser = null;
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

  // Get roles display string
  getRolesDisplay(user: User): string {
    return user.roles?.join(', ') || '-';
  }
}
