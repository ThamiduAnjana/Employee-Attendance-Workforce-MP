import { createActionGroup, emptyProps, props } from '@ngrx/store';
import {
  Permission,
  RoleWithPermissions,
  RolePermission,
  CreateRoleRequest,
  UpdateRoleRequest,
} from './permission.model';

export const PermissionActions = createActionGroup({
  source: 'Permission',
  events: {
    // Load all permissions
    'Load Permissions': emptyProps(),
    'Load Permissions Success': props<{ permissions: Permission[] }>(),
    'Load Permissions Failure': props<{ error: string }>(),

    // Load roles with permissions
    'Load Roles With Permissions': props<{ search?: string }>(),
    'Load Roles With Permissions Success': props<{
      roles: RoleWithPermissions[];
    }>(),
    'Load Roles With Permissions Failure': props<{ error: string }>(),

    // Load single role permissions
    'Load Role Permissions': props<{ roleId: string }>(),
    'Load Role Permissions Success': props<{ rolePermission: RolePermission }>(),
    'Load Role Permissions Failure': props<{ error: string }>(),

    // Create role
    'Create Role': props<{ request: CreateRoleRequest }>(),
    'Create Role Success': props<{ role: RoleWithPermissions }>(),
    'Create Role Failure': props<{ error: string }>(),

    // Update role
    'Update Role': props<{ id: string; request: UpdateRoleRequest }>(),
    'Update Role Success': props<{ role: RoleWithPermissions }>(),
    'Update Role Failure': props<{ error: string }>(),

    // Update role permissions only
    'Update Role Permissions': props<{
      roleId: string;
      permissionIds: number[];
    }>(),
    'Update Role Permissions Success': props<{
      rolePermission: RolePermission;
    }>(),
    'Update Role Permissions Failure': props<{ error: string }>(),

    // Delete role
    'Delete Role': props<{ id: string }>(),
    'Delete Role Success': props<{ id: string }>(),
    'Delete Role Failure': props<{ error: string }>(),

    // Set filters
    'Set Filters': props<{ filters: { search?: string } }>(),

    // Clear selected role
    'Clear Selected Role': emptyProps(),
  },
});
