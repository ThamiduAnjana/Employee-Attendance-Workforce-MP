/**
 * Supplier Interface
 */
export interface Supplier {
  id: string;
  code?: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  status: 'active' | 'inactive';
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Supplier Filters
 */
export interface SupplierFilters {
  search?: string;
  status?: 'active' | 'inactive';
  city?: string;
  country?: string;
}
