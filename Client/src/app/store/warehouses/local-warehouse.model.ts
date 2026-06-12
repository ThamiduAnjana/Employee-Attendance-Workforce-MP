/**
 * LocalAgent Warehouse DTO
 * Matches the LocalWarehouseDto from the LocalAgent API
 */
export interface LocalWarehouse {
  serverId: number;
  publicId: string;
  code: string;
  name: string;
  address?: string;
  branchId: number;
  branchName?: string;
  isActive: boolean;
}

/**
 * Create Warehouse Request
 * Matches CreateWarehouseRequest from LocalAgent API
 */
export interface CreateLocalWarehouseRequest {
  code: string;
  name: string;
  address?: string;
  branchId: number;
}

/**
 * Update Warehouse Request
 * Matches UpdateWarehouseRequest from LocalAgent API
 */
export interface UpdateLocalWarehouseRequest {
  code?: string;
  name?: string;
  address?: string;
  branchId?: number;
  isActive?: boolean;
}
