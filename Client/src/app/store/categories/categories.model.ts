/**
 * Category Interface
 */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  parentCategoryId?: string;
  parentCategoryName?: string;
  status: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
  isSelected?: boolean;
  shortCode?: string;
  fullCode?: string;
  branches?: string[];
  invoiceCount?: string | number;
  showInMainMenu?: boolean;
  excludeFromServiceCharge?: boolean;
  botKotPotEtc?: string[];
}

/**
 * Category Filters
 */
export interface CategoryFilters {
  search?: string;
  status?: 'active' | 'inactive';
  parentCategoryId?: string;
}
