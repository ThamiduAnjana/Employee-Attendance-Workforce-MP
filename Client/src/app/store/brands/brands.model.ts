/**
 * Brand Interface
 */
export interface Brand {
  id: string;
  code?: string;
  name: string;
  description?: string;
  imageUrl?: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
  isSelected?: boolean;
}

/**
 * Brand Filters
 */
export interface BrandFilters {
  search?: string;
  status?: 'active' | 'inactive';
}
