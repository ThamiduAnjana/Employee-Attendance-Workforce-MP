/**
 * Role Interface
 */
export interface Role {
  id: string;
  publicId: string;
  roleName: string;
  userCount: number;
}

/**
 * Local Role DTO (from LocalAgent API)
 */
export interface LocalRole {
  serverId: number;
  publicId: string;
  roleName: string;
  userCount: number;
}
