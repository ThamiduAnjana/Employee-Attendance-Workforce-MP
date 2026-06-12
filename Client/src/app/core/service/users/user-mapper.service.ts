import { Injectable } from '@angular/core';
import { User, UserBranch } from '../../../store/users/user.model';
import {
  LocalUser,
  LocalUserBranch,
  CreateLocalUserRequest,
  UpdateLocalUserRequest,
  CreateUserBranchRequest,
} from '../../../store/users/local-user.model';

/**
 * Service to map between LocalAgent DTOs and frontend User model
 */
@Injectable({
  providedIn: 'root',
})
export class UserMapperService {
  /**
   * Map LocalAgent user to frontend User model
   */
  toUser(localUser: LocalUser): User {
    return {
      id: localUser.serverId.toString(),
      publicId: localUser.publicId,
      username: localUser.username,
      isActive: localUser.isActive,
      hasPin: localUser.hasPin,
      lastOnlineLoginUtc: localUser.lastOnlineLoginUtc,
      lastSyncedAtUtc: localUser.lastSyncedAtUtc,
      roles: localUser.roles || [],
      branches: (localUser.branches || []).map((b) => this.toBranch(b)),
    };
  }

  /**
   * Map LocalAgent branch to frontend UserBranch model
   */
  private toBranch(localBranch: LocalUserBranch): UserBranch {
    return {
      branchId: localBranch.branchId.toString(),
      branchName: localBranch.branchName,
      isDefault: localBranch.isDefault,
    };
  }

  /**
   * Map array of LocalAgent users to frontend User array
   */
  toUsers(localUsers: LocalUser[]): User[] {
    return localUsers.map((u) => this.toUser(u));
  }

  /**
   * Map frontend create request to LocalAgent format
   */
  toCreateRequest(
    user: Partial<User> & {
      password: string;
      pin?: string;
      roleIds?: string[];
      branchIds?: { id: string; isDefault: boolean }[];
    }
  ): CreateLocalUserRequest {
    return {
      username: user.username || '',
      password: user.password,
      pin: user.pin,
      isActive: user.isActive ?? true,
      roleIds: user.roleIds?.map((id) => parseInt(id, 10)),
      branches: user.branchIds?.map((b) => ({
        branchId: parseInt(b.id, 10),
        isDefault: b.isDefault,
      })),
    };
  }

  /**
   * Map frontend update request to LocalAgent format
   */
  toUpdateRequest(
    changes: Partial<User> & {
      password?: string;
      pin?: string;
      roleIds?: string[];
      branchIds?: { id: string; isDefault: boolean }[];
    }
  ): UpdateLocalUserRequest {
    const request: UpdateLocalUserRequest = {};

    if (changes.username !== undefined) request.username = changes.username;
    if (changes.password !== undefined) request.password = changes.password;
    if (changes.pin !== undefined) request.pin = changes.pin;
    if (changes.isActive !== undefined) request.isActive = changes.isActive;
    if (changes.roleIds !== undefined)
      request.roleIds = changes.roleIds.map((id) => parseInt(id, 10));
    if (changes.branchIds !== undefined)
      request.branches = changes.branchIds.map((b) => ({
        branchId: parseInt(b.id, 10),
        isDefault: b.isDefault,
      }));

    return request;
  }
}
