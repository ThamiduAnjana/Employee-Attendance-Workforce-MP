/**
 * Warranty Interface
 */
export interface Warranty {
  id: string;
  name: string;
  duration: number;
  durationUnit: 'Month' | 'Year';
  description?: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
  isSelected?: boolean;
}

/**
 * Warranty Filters
 */
export interface WarrantyFilters {
  search?: string;
  status?: 'active' | 'inactive';
}
