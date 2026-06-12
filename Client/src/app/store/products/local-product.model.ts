/**
 * LocalAgent Product DTO
 * Matches the LocalProductDto from the LocalAgent API
 */
export interface LocalProduct {
  serverId: number;
  publicId: string;
  sku: string;
  name: string;
  itemType: string;
  baseUomId?: number;
  baseUomCode?: string;
  isActive?: boolean;
  price?: number;
  taxRate?: number;
}

/**
 * Wire shape for `CreateProductRequest.generalProductInfo` — must match
 * `Pos.LocalAgent.Application.Features.Products.DTOs.GeneralProductDetail` (camelCase JSON).
 */
export interface GeneralProductDetail {
  serverId: number;
  publicId: string | null;
  name: string;
  industryTypeId: number;
  itemType: string;
  subName?: string | null;
  slug: string;
  hsCode?: string | null;
  otherName?: string | null;
  status?: number | null;
  brandId?: number | null;
  categoryId?: number | null;
  subCategoryId?: number | null;
  sku: string;
  productCategories?: string[] | null;
  productBrand?: string | null;
  sellingType?: string | null;
  drugType?: string | null;
  saltComposition?: string | null;
  storageCondition?: string | null;
  preparationTime?: string | null;
  isAllergen?: boolean | null;
  recipeVariation?: boolean | null;
  partNumber?: string | null;
  compatibilityInfo?: string | null;
  warrantyPeriodMonths?: number | null;
  lengthHandlingMode?: string | null;
  lengthPrecision?: number | null;
  lengthRoundingMethod?: string | null;
  fastMoving: boolean;
  showInMainMenu: boolean;
  notForSale: boolean;
  employeeCommissionType: string;
  employeeCommissionValue: number;
  baseUomId: number | null;
  price?: number;
  barcode: string;
}

/**
 * Create Product Request
 * Matches CreateProductRequest from LocalAgent API
 */
export interface CreateLocalProductRequest {
  generalProductInfo: GeneralProductDetail;
}

/**
 * Update Product Request
 * Matches UpdateProductRequest from LocalAgent API
 */
export interface UpdateLocalProductRequest {
  sku?: string;
  name?: string;
  itemType?: string;
  baseUomId?: number;
  price?: number;
  isActive?: boolean;
}
