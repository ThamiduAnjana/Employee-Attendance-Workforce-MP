/**
 * Product Interface
 */
export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode?: string;
  description?: string;
  categoryId: string;
  categoryName?: string;
  subcategoryId?: string;
  brandId?: string;
  brandName?: string;
  unitId?: string;
  unitName?: string;
  price: number;
  costPrice?: number;
  quantity: number;
  minQuantity?: number;
  taxRate?: number;
  discount?: number;
  discountType?: 'percentage' | 'fixed';
  images?: string[];
  thumbnail?: string;
  status: 'active' | 'inactive' | 'out_of_stock';
  expiryDate?: string;
  manufacturingDate?: string;
  warehouseId?: string;
  supplierId?: string;
  variants?: ProductVariant[];
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Product Variant
 */
export interface ProductVariant {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  attributes: Record<string, string>;
}

/**
 * Product Filters
 */
export interface ProductFilters {
  search?: string;
  categoryId?: string;
  brandId?: string;
  status?: 'active' | 'inactive' | 'out_of_stock';
  minPrice?: number;
  maxPrice?: number;
  lowStock?: boolean;
  expired?: boolean;
}

/**
 * Product Sort Options
 */
export interface ProductSort {
  field: 'name' | 'price' | 'quantity' | 'createdAt';
  order: 'asc' | 'desc';
}


/**
 * Add Product: reactive form value model
 * Mirrors `add-product.component.ts` `productForm` structure.
 */
export interface ProductFormValue {
  generalInfo: ProductFormGeneralInfo;
  pricing: ProductFormPricing;
  inventory: ProductFormInventory;
}

export interface ProductFormGeneralInfo {
  name: string;
  industryTypeId: number;
  productTypeId: string;
  subName?: string | null;
  slug: string;
  hsCode?: string | null;
  sku: string;
  productCategories: string[];
  productBrand: string | null;
  sellingType: string;
  status: 'active' | 'inactive';
  drugType?: string | null;
  saltComposition?: string | null;
  storageCondition?: string | null;
  preparationTime?: number | null;
  isAllergen: boolean;
  recipeVariation: boolean;
  partNumber?: string | null;
  compatibilityInfo?: string | null;
  warrantyPeriodMonths?: number | null;
  lengthHandlingMode: 'default' | 'length' | 'thickness';
  lengthPrecision: number;
  lengthRoundingMethod: 'round' | 'floor' | 'ceil';
  fastMoving: boolean;
  showInMainMenu: boolean;
  notForSale: boolean;
  employeeCommissionType: 'amount' | 'percentage';
  employeeCommissionValue?: number | null;
  /** UOM / barcode live on the add-product generalInfo group; optional until UI wires them. */
  baseUomId?: number | null;
  barcode?: string;
}

export interface ProductFormPricing {
  price: number;
  discount: number;
}

export interface ProductFormInventory {
  stock: number;
  minStock: number;
}
