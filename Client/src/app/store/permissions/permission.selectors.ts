import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  PermissionsState,
  permissionAdapter,
  roleAdapter,
} from './permission.reducer';

/**
 * Feature Selector
 */
export const selectPermissionsState =
  createFeatureSelector<PermissionsState>('permissions');

/**
 * Permission Entity Selectors
 */
const permissionSelectors = permissionAdapter.getSelectors();
const roleSelectors = roleAdapter.getSelectors();

/**
 * Select Permissions Entity State
 */
export const selectPermissionsEntityState = createSelector(
  selectPermissionsState,
  (state) => state.permissions
);

/**
 * Select Roles Entity State
 */
export const selectRolesEntityState = createSelector(
  selectPermissionsState,
  (state) => state.roles
);

/**
 * Select All Permissions
 */
export const selectAllPermissions = createSelector(
  selectPermissionsEntityState,
  permissionSelectors.selectAll
);

/**
 * Select Permissions by Module
 */
export const selectPermissionsByModule = createSelector(
  selectAllPermissions,
  (permissions) => {
    const grouped: { [module: string]: typeof permissions } = {};
    permissions.forEach((p) => {
      if (!grouped[p.module]) {
        grouped[p.module] = [];
      }
      grouped[p.module].push(p);
    });
    return grouped;
  }
);

/**
 * Select Permission Modules
 */
export const selectPermissionModules = createSelector(
  selectPermissionsByModule,
  (grouped) => Object.keys(grouped).sort()
);

/**
 * Select All Roles with Permissions
 */
export const selectAllRolesWithPermissions = createSelector(
  selectRolesEntityState,
  roleSelectors.selectAll
);

/**
 * Select Filtered Roles
 */
export const selectFilteredRoles = createSelector(
  selectAllRolesWithPermissions,
  selectPermissionsState,
  (roles, state) => {
    let filtered = [...roles];

    if (state.filters.search) {
      const search = state.filters.search.toLowerCase();
      filtered = filtered.filter((r) =>
        r.roleName.toLowerCase().includes(search)
      );
    }

    return filtered;
  }
);

/**
 * Select Selected Role Permission
 */
export const selectSelectedRolePermission = createSelector(
  selectPermissionsState,
  (state) => state.selectedRolePermission
);

/**
 * Select Loading State
 */
export const selectPermissionsLoading = createSelector(
  selectPermissionsState,
  (state) => state.loading
);

/**
 * Select Roles Loading State (for role-permissions)
 */
export const selectRolePermissionsLoading = createSelector(
  selectPermissionsState,
  (state) => state.rolesLoading
);

/**
 * Select Error
 */
export const selectPermissionsError = createSelector(
  selectPermissionsState,
  (state) => state.error
);

/**
 * Select Filters
 */
export const selectFilters = createSelector(
  selectPermissionsState,
  (state) => state.filters
);
