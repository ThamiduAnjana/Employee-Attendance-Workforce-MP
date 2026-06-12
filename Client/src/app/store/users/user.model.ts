/**
 * User Interface
 */
export interface User {
  id: string;
  publicId: string;
  username: string;
  isActive: boolean;
  hasPin: boolean;
  lastOnlineLoginUtc?: string;
  lastSyncedAtUtc: string;
  roles: string[];
  branches: UserBranch[];
}

export interface UserBranch {
  branchId: string;
  branchName: string;
  isDefault: boolean;
}

/**
 * User Filters
 */
export interface UserFilters {
  search?: string;
  status?: 'active' | 'inactive';
  roleId?: string;
}
