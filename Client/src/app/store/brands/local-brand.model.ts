/**
 * LocalAgent Brand DTO
 * Matches the LocalBrandDto from the LocalAgent API
 */
export interface LocalBrand {
  serverId: number;
  publicId: string;
  code: string;
  name: string;
  description?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
}

/**
 * Create Brand Request
 * Matches CreateBrandRequest from LocalAgent API
 */
export interface CreateLocalBrandRequest {
  code: string;
  name: string;
  description?: string;
  imageUrl?: string;
}

/**
 * Update Brand Request
 * Matches UpdateBrandRequest from LocalAgent API
 */
export interface UpdateLocalBrandRequest {
  code?: string;
  name?: string;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
}
