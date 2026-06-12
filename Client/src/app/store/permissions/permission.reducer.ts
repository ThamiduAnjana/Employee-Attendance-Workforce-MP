import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Permission, RoleWithPermissions, RolePermission } from './permission.model';
import { PermissionActions } from './permission.actions';

/**
 * Permission Entity Adapter
 */
export const permissionAdapter: EntityAdapter<Permission> =
  createEntityAdapter<Permission>({
    selectId: (permission) => permission.id,
    sortComparer: (a, b) => a.permKey.localeCompare(b.permKey),
  });

/**
 * Role with Permissions Entity Adapter
 */
export const roleAdapter: EntityAdapter<RoleWithPermissions> =
  createEntityAdapter<RoleWithPermissions>({
    selectId: (role) => role.id,
    sortComparer: (a, b) => a.roleName.localeCompare(b.roleName),
  });

/**
 * Permissions State Interface
 */
export interface PermissionsState {
  permissions: EntityState<Permission>;
  roles: EntityState<RoleWithPermissions>;
  selectedRolePermission: RolePermission | null;
  loading: boolean;
  rolesLoading: boolean;
  error: string | null;
  filters: {
    search: string;
  };
}

/**
 * Initial State
 */
export const initialState: PermissionsState = {
  permissions: permissionAdapter.getInitialState(),
  roles: roleAdapter.getInitialState(),
  selectedRolePermission: null,
  loading: false,
  rolesLoading: false,
  error: null,
  filters: {
    search: '',
  },
};

/**
 * Permissions Reducer
 */
export const permissionsReducer = createReducer(
  initialState,

  // Load Permissions
  on(PermissionActions.loadPermissions, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(PermissionActions.loadPermissionsSuccess, (state, { permissions }) => ({
    ...state,
    permissions: permissionAdapter.setAll(permissions, state.permissions),
    loading: false,
  })),
  on(PermissionActions.loadPermissionsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load Roles with Permissions
  on(PermissionActions.loadRolesWithPermissions, (state) => ({
    ...state,
    rolesLoading: true,
    error: null,
  })),
  on(PermissionActions.loadRolesWithPermissionsSuccess, (state, { roles }) => ({
    ...state,
    roles: roleAdapter.setAll(roles, state.roles),
    rolesLoading: false,
  })),
  on(PermissionActions.loadRolesWithPermissionsFailure, (state, { error }) => ({
    ...state,
    rolesLoading: false,
    error,
  })),

  // Load Role Permissions
  on(PermissionActions.loadRolePermissions, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(PermissionActions.loadRolePermissionsSuccess, (state, { rolePermission }) => ({
    ...state,
    selectedRolePermission: rolePermission,
    loading: false,
  })),
  on(PermissionActions.loadRolePermissionsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Create Role
  on(PermissionActions.createRole, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(PermissionActions.createRoleSuccess, (state, { role }) => ({
    ...state,
    roles: roleAdapter.addOne(role, state.roles),
    loading: false,
  })),
  on(PermissionActions.createRoleFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Update Role
  on(PermissionActions.updateRole, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(PermissionActions.updateRoleSuccess, (state, { role }) => ({
    ...state,
    roles: roleAdapter.upsertOne(role, state.roles),
    loading: false,
  })),
  on(PermissionActions.updateRoleFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Update Role Permissions
  on(PermissionActions.updateRolePermissions, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(PermissionActions.updateRolePermissionsSuccess, (state, { rolePermission }) => ({
    ...state,
    selectedRolePermission: rolePermission,
    // Also update the role in the list
    roles: roleAdapter.updateOne(
      {
        id: rolePermission.roleId,
        changes: {
          permissions: rolePermission.permissions.map((p) => p.permKey),
        },
      },
      state.roles
    ),
    loading: false,
  })),
  on(PermissionActions.updateRolePermissionsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Delete Role
  on(PermissionActions.deleteRole, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(PermissionActions.deleteRoleSuccess, (state, { id }) => ({
    ...state,
    roles: roleAdapter.removeOne(id, state.roles),
    loading: false,
  })),
  on(PermissionActions.deleteRoleFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Set Filters
  on(PermissionActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
  })),

  // Clear Selected Role
  on(PermissionActions.clearSelectedRole, (state) => ({
    ...state,
    selectedRolePermission: null,
  }))
);
