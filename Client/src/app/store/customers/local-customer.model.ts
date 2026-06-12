/**
 * LocalAgent Customer DTO
 * Matches the LocalCustomerDto from the LocalAgent API
 */
export interface LocalCustomer {
  serverId: number;
  publicId: string;
  code: string;
  name: string;
  phone?: string;
  email?: string;
  customerGroupId?: number;
  customerGroupName?: string;
  isActive: boolean;
}

/**
 * Create Customer Request
 * Matches CreateCustomerRequest from LocalAgent API
 */
export interface CreateLocalCustomerRequest {
  code: string;
  name: string;
  phone?: string;
  email?: string;
  customerGroupId?: number;
}

/**
 * Update Customer Request
 * Matches UpdateCustomerRequest from LocalAgent API
 */
export interface UpdateLocalCustomerRequest {
  code?: string;
  name?: string;
  phone?: string;
  email?: string;
  customerGroupId?: number;
  isActive?: boolean;
}
