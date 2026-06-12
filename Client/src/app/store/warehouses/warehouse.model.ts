/**
 * Warehouse Interface
 */
export interface Warehouse {
  id: string;
  code: string;
  name: string;
  address?: string;
  branchId?: string;
  branchName?: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Warehouse Filters
 */
export interface WarehouseFilters {
  search?: string;
  status?: 'active' | 'inactive';
  branchId?: string;
}
