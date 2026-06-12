/**
 * LocalAgent User DTO
 */
export interface LocalUser {
  serverId: number;
  publicId: string;
  username: string;
  isActive: boolean;
  hasPin: boolean;
  lastOnlineLoginUtc?: string;
  lastSyncedAtUtc: string;
  roles: string[];
  branches: LocalUserBranch[];
}

export interface LocalUserBranch {
  branchId: number;
  branchName: string;
  isDefault: boolean;
}

/**
 * Create User Request
 */
export interface CreateLocalUserRequest {
  username: string;
  password: string;
  pin?: string;
  isActive: boolean;
  roleIds?: number[];
  branches?: CreateUserBranchRequest[];
}

export interface CreateUserBranchRequest {
  branchId: number;
  isDefault: boolean;
}

/**
 * Update User Request
 */
export interface UpdateLocalUserRequest {
  username?: string;
  password?: string;
  pin?: string;
  isActive?: boolean;
  roleIds?: number[];
  branches?: CreateUserBranchRequest[];
}
