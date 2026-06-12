/**
 * LocalAgent Unit DTO
 * Matches the LocalUomDto from the LocalAgent API
 */
export interface LocalUnit {
  serverId: number;
  publicId: string;
  code: string;
  name: string;
  isActive: boolean;
  createdAt: string;
}

/**
 * Create Unit Request
 * Matches CreateUomRequest from LocalAgent API
 */
export interface CreateLocalUnitRequest {
  code: string;
  name: string;
}

/**
 * Update Unit Request
 * Matches UpdateUomRequest from LocalAgent API
 */
export interface UpdateLocalUnitRequest {
  code?: string;
  name?: string;
  isActive?: boolean;
}
