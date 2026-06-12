/**
 * LocalAgent Supplier DTO
 * Matches the LocalSupplierDto from the LocalAgent API
 */
export interface LocalSupplier {
  serverId: number;
  publicId: string;
  code: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  isActive: boolean;
}

/**
 * Create Supplier Request
 * Matches CreateSupplierRequest from LocalAgent API
 */
export interface CreateLocalSupplierRequest {
  code: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
}

/**
 * Update Supplier Request
 * Matches UpdateSupplierRequest from LocalAgent API
 */
export interface UpdateLocalSupplierRequest {
  code?: string;
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  isActive?: boolean;
}
