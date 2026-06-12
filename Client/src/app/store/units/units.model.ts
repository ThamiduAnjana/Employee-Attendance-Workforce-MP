/**
 * Unit Interface
 */
export interface Unit {
  id: string;
  code: string;
  name: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
  isSelected?: boolean;
}

/**
 * Unit Filters
 */
export interface UnitFilters {
  search?: string;
  status?: 'active' | 'inactive';
}
