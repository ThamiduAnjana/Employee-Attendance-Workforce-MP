import { Injectable } from '@angular/core';
import { Product, ProductFormValue } from '../../../store/products/products.model';
import {
  LocalProduct,
  CreateLocalProductRequest,
  UpdateLocalProductRequest,
  GeneralProductDetail,
} from '../../../store/products/local-product.model';

/**
 * Service to map between LocalAgent DTOs and frontend Product model
 */
@Injectable({
  providedIn: 'root'
})
export class ProductMapperService {

  /**
   * Map LocalAgent product to frontend Product model
   */
  toProduct(localProduct: LocalProduct): Product {
    return {
      id: localProduct.serverId.toString(),
      name: localProduct.name,
      sku: localProduct.sku,
      categoryId: '', // Not available in LocalAgent
      price: localProduct.price ?? 0,
      quantity: 0, // Stock managed separately
      status: localProduct.isActive ? 'active' : 'inactive',
      taxRate: localProduct.taxRate,
      unitId: localProduct.baseUomId?.toString(),
      unitName: localProduct.baseUomCode,
    };
  }

  /**
   * Map array of LocalAgent products to frontend Product array
   */
  toProducts(localProducts: LocalProduct[]): Product[] {
    return localProducts.map(p => this.toProduct(p));
  }

  /**
   * Map frontend Product to LocalAgent CreateProductRequest
   */
  toCreateRequest(productFormValue: Partial<ProductFormValue>): CreateLocalProductRequest {
    const generalInfo = productFormValue.generalInfo;
    if (!generalInfo) {
      throw new Error('Missing `generalInfo` in productFormValue');
    }

    const name = generalInfo.name ?? '';
    const sku = generalInfo.sku ?? '';
    const slug =
      generalInfo.slug ??
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const itemType = String(generalInfo.productTypeId ?? 'single');

    const extras = productFormValue as Partial<ProductFormValue> & {
      baseUomId?: number;
      barcode?: string;
    };
    const giUom =
      generalInfo.baseUomId != null && generalInfo.baseUomId !== 0
        ? generalInfo.baseUomId
        : extras.baseUomId != null && extras.baseUomId !== 0
          ? extras.baseUomId
          : 1;
    const barcode = (generalInfo.barcode ?? extras.barcode ?? '').trim();
    const price = productFormValue.pricing?.price ?? undefined;

    const parseOptionalLong = (v: string | null | undefined): number | undefined => {
      if (v == null || v === '') return undefined;
      const n = Number(v);
      return Number.isFinite(n) ? Math.trunc(n) : undefined;
    };

    const statusInt: number | null =
      generalInfo.status === 'active' ? 1 : generalInfo.status === 'inactive' ? 0 : null;

    const generalProductInfo: GeneralProductDetail = {
      serverId: 0,
      publicId: '00000000-0000-0000-0000-000000000000',
      name,
      industryTypeId: generalInfo.industryTypeId,
      itemType,
      subName: generalInfo.subName ?? undefined,
      slug,
      hsCode: generalInfo.hsCode ?? undefined,
      otherName: undefined,
      status: statusInt,
      brandId: parseOptionalLong(generalInfo.productBrand ?? undefined),
      categoryId: parseOptionalLong(generalInfo.productCategories?.[0]),
      subCategoryId: parseOptionalLong(generalInfo.productCategories?.[1]),
      sku,
      productCategories:
        generalInfo.productCategories?.length ? generalInfo.productCategories : undefined,
      productBrand: generalInfo.productBrand ?? undefined,
      sellingType: generalInfo.sellingType ?? undefined,
      drugType: generalInfo.drugType ?? undefined,
      saltComposition: generalInfo.saltComposition ?? undefined,
      storageCondition: generalInfo.storageCondition ?? undefined,
      preparationTime:
        generalInfo.preparationTime != null ? String(generalInfo.preparationTime) : undefined,
      isAllergen: generalInfo.isAllergen,
      recipeVariation: generalInfo.recipeVariation,
      partNumber: generalInfo.partNumber ?? undefined,
      compatibilityInfo: generalInfo.compatibilityInfo ?? undefined,
      warrantyPeriodMonths: generalInfo.warrantyPeriodMonths ?? undefined,
      lengthHandlingMode: generalInfo.lengthHandlingMode ?? undefined,
      lengthPrecision: generalInfo.lengthPrecision ?? undefined,
      lengthRoundingMethod: generalInfo.lengthRoundingMethod ?? undefined,
      fastMoving: !!generalInfo.fastMoving,
      showInMainMenu: !!generalInfo.showInMainMenu,
      notForSale: !!generalInfo.notForSale,
      employeeCommissionType: generalInfo.employeeCommissionType ?? 'percentage',
      employeeCommissionValue: generalInfo.employeeCommissionValue ?? 0,
      baseUomId: giUom,
      price,
      barcode,
    };
    return {
      generalProductInfo,
    };
  }

  /**
   * Map frontend Product changes to LocalAgent UpdateProductRequest
   */
  toUpdateRequest(changes: Partial<Product>): UpdateLocalProductRequest {
    const request: UpdateLocalProductRequest = {};

    if (changes.sku !== undefined) request.sku = changes.sku;
    if (changes.name !== undefined) request.name = changes.name;
    if (changes.unitId !== undefined) request.baseUomId = parseInt(changes.unitId, 10);
    if (changes.price !== undefined) request.price = changes.price;
    if (changes.status !== undefined) request.isActive = changes.status === 'active';

    return request;
  }
}
