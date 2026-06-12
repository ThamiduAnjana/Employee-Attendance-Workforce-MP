/**
 * LocalAgent Category DTO
 * Matches the LocalCategoryDto from the LocalAgent API
 */
export interface LocalCategory {
  serverId: number;
  publicId: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  parentCategoryId?: number;
  parentCategoryName?: string;
  isActive: boolean;
  shortCode?: string;
  fullCode?: string;
  branch?: string;
  printType?: string;
  isMainMenu?: boolean;
  isExcludeCharge?: boolean;
  createdAt: string;
}

/**
 * Create Category Request
 * Matches CreateCategoryRequest from LocalAgent API
 */
export interface CreateLocalCategoryRequest {
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  parentCategoryId?: number;
  shortCode?: string;
  fullCode?: string;
  branch?: string;
  printType?: string;
  isActive?: boolean;
  isMainMenu?: boolean;
  isExcludeCharge?: boolean;
}

/**
 * Update Category Request
 * Matches UpdateCategoryRequest from LocalAgent API
 */
export interface UpdateLocalCategoryRequest {
  name?: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  parentCategoryId?: number;
  isActive?: boolean;
  shortCode?: string;
  fullCode?: string;
  branch?: string;
  printType?: string;
  isMainMenu?: boolean;
  isExcludeCharge?: boolean;
}
