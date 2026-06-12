import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Sort, MatSortModule } from '@angular/material/sort';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';

import { SidebarService } from '../../../core/core.index';
import { routes } from '../../../core/helpers/routes';
import { Permission } from '../../../store/permissions/permission.model';
import { PermissionActions } from '../../../store/permissions/permission.actions';
import {
  selectAllPermissions,
  selectPermissionsByModule,
  selectSelectedRolePermission,
  selectPermissionsLoading,
  selectPermissionsError,
} from '../../../store/permissions/permission.selectors';

interface ModulePermission {
  module: string;
  permissions: Permission[];
  selectedPermissions: Set<string>;
  allowAll: boolean;
}

@Component({
  selector: 'app-permissions',
  templateUrl: './permissions.component.html',
  styleUrl: './permissions.component.scss',
  imports: [CommonModule, FormsModule, MatSelectModule, MatSortModule, RouterLink],
})
export class PermissionsComponent implements OnInit, OnDestroy {
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private sidebar = inject(SidebarService);

  public routes = routes;

  // Observables from store
  permissions$ = this.store.select(selectAllPermissions);
  permissionsByModule$ = this.store.select(selectPermissionsByModule);
  rolePermission$ = this.store.select(selectSelectedRolePermission);
  loading$ = this.store.select(selectPermissionsLoading);
  error$ = this.store.select(selectPermissionsError);

  // Local state
  roleId: string | null = null;
  roleName: string = '';
  modulePermissions: ModulePermission[] = [];
  searchDataValue = '';
  isCollapsed = false;
  hasChanges = false;

  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    // Get roleId from query params
    this.subscriptions.push(
      this.route.queryParams.subscribe((params) => {
        this.roleId = params['roleId'];
        if (this.roleId) {
          this.loadData();
        } else {
          // If no roleId, redirect back to roles
          this.router.navigate([this.routes.rolesPermission]);
        }
      })
    );

    // Subscribe to permissions by module
    this.subscriptions.push(
      this.permissionsByModule$.subscribe((grouped) => {
        this.buildModulePermissions(grouped);
      })
    );

    // Subscribe to role permissions
    this.subscriptions.push(
      this.rolePermission$.subscribe((rolePermission) => {
        if (rolePermission) {
          this.roleName = rolePermission.roleName;
          this.applyRolePermissions(rolePermission.permissions);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.store.dispatch(PermissionActions.clearSelectedRole());
  }

  loadData(): void {
    this.store.dispatch(PermissionActions.loadPermissions());
    if (this.roleId) {
      this.store.dispatch(PermissionActions.loadRolePermissions({ roleId: this.roleId }));
    }
  }

  private buildModulePermissions(grouped: { [module: string]: Permission[] }): void {
    this.modulePermissions = Object.keys(grouped)
      .sort()
      .map((module) => ({
        module,
        permissions: grouped[module],
        selectedPermissions: new Set<string>(),
        allowAll: false,
      }));
  }

  private applyRolePermissions(permissions: Permission[]): void {
    const permKeySet = new Set(permissions.map((p) => p.permKey));

    this.modulePermissions.forEach((mp) => {
      mp.selectedPermissions = new Set(
        mp.permissions.filter((p) => permKeySet.has(p.permKey)).map((p) => p.id)
      );
      mp.allowAll = mp.permissions.every((p) => permKeySet.has(p.permKey));
    });

    this.hasChanges = false;
  }

  // Toggle permission for a specific action
  togglePermission(modulePermission: ModulePermission, permission: Permission): void {
    if (modulePermission.selectedPermissions.has(permission.id)) {
      modulePermission.selectedPermissions.delete(permission.id);
    } else {
      modulePermission.selectedPermissions.add(permission.id);
    }

    // Update allowAll status
    modulePermission.allowAll = modulePermission.permissions.every((p) =>
      modulePermission.selectedPermissions.has(p.id)
    );

    this.hasChanges = true;
  }

  // Toggle all permissions for a module
  toggleAllForModule(modulePermission: ModulePermission): void {
    if (modulePermission.allowAll) {
      // Deselect all
      modulePermission.selectedPermissions.clear();
      modulePermission.allowAll = false;
    } else {
      // Select all
      modulePermission.permissions.forEach((p) => {
        modulePermission.selectedPermissions.add(p.id);
      });
      modulePermission.allowAll = true;
    }

    this.hasChanges = true;
  }

  // Check if a permission is selected
  isPermissionSelected(modulePermission: ModulePermission, permission: Permission): boolean {
    return modulePermission.selectedPermissions.has(permission.id);
  }

  // Save changes
  saveChanges(): void {
    if (!this.roleId) return;

    const selectedPermissionIds: number[] = [];

    this.modulePermissions.forEach((mp) => {
      mp.selectedPermissions.forEach((permId) => {
        selectedPermissionIds.push(parseInt(permId, 10));
      });
    });

    this.store.dispatch(
      PermissionActions.updateRolePermissions({
        roleId: this.roleId,
        permissionIds: selectedPermissionIds,
      })
    );

    this.hasChanges = false;
  }

  // Search functionality
  searchData(value: string): void {
    this.searchDataValue = value.trim().toLowerCase();
  }

  // Get filtered module permissions
  getFilteredModulePermissions(): ModulePermission[] {
    if (!this.searchDataValue) {
      return this.modulePermissions;
    }

    return this.modulePermissions.filter(
      (mp) =>
        mp.module.toLowerCase().includes(this.searchDataValue) ||
        mp.permissions.some((p) => p.permKey.toLowerCase().includes(this.searchDataValue))
    );
  }

  // Sorting
  sortData(sort: Sort): void {
    if (!sort.active || sort.direction === '') {
      return;
    }

    this.modulePermissions = [...this.modulePermissions].sort((a, b) => {
      return (a.module < b.module ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
    });
  }

  // Toggle sidebar collapse
  toggleCollapse(): void {
    this.sidebar.toggleCollapse();
    this.isCollapsed = !this.isCollapsed;
  }

  // Get action display name
  getActionDisplay(action: string): string {
    const actionMap: { [key: string]: string } = {
      read: 'Read',
      write: 'Write',
      create: 'Create',
      delete: 'Delete',
      import: 'Import',
      export: 'Export',
      access: 'Access',
    };
    return actionMap[action.toLowerCase()] || action;
  }
}
