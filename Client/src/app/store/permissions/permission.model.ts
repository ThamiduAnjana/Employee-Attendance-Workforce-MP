/**
 * Permission Interface
 */
export interface Permission {
  id: string;
  publicId: string;
  permKey: string;
  module: string;
  action: string;
}

/**
 * Local Permission DTO (from LocalAgent API)
 */
export interface LocalPermission {
  serverId: number;
  publicId: string;
  permKey: string;
  module: string;
  action: string;
}

/**
 * Role with Permissions Interface
 */
export interface RoleWithPermissions {
  id: string;
  publicId: string;
  roleName: string;
  userCount: number;
  permissions: string[];
  isActive?: boolean;
  createdAt?: string;
}

/**
 * Local Role with Permissions DTO (from LocalAgent API)
 */
export interface LocalRoleWithPermissions {
  serverId: number;
  publicId: string;
  roleName: string;
  userCount: number;
  permissions: string[];
}

/**
 * Role Permission DTO
 */
export interface RolePermission {
  roleId: string;
  rolePublicId: string;
  roleName: string;
  permissions: Permission[];
}

/**
 * Local Role Permission DTO
 */
export interface LocalRolePermission {
  roleId: number;
  rolePublicId: string;
  roleName: string;
  permissions: LocalPermission[];
}

/**
 * Create Role Request
 */
export interface CreateRoleRequest {
  roleName: string;
  permissionIds?: number[];
}

/**
 * Update Role Request
 */
export interface UpdateRoleRequest {
  roleName: string;
  permissionIds?: number[];
}

/**
 * Update Role Permissions Request
 */
export interface UpdateRolePermissionsRequest {
  permissionIds: number[];
}
