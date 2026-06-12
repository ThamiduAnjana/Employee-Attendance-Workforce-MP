import { Injectable } from '@angular/core';
import { Brand } from '../../../store/brands/brands.model';
import { LocalBrand, CreateLocalBrandRequest, UpdateLocalBrandRequest } from '../../../store/brands/local-brand.model';

/**
 * Service to map between LocalAgent DTOs and frontend Brand model
 */
@Injectable({
  providedIn: 'root'
})
export class BrandMapperService {

  /**
   * Map LocalAgent brand to frontend Brand model
   */
  toBrand(localBrand: LocalBrand): Brand {
    return {
      id: localBrand.serverId.toString(),
      code: localBrand.code,
      name: localBrand.name,
      description: localBrand.description,
      imageUrl: localBrand.imageUrl,
      status: localBrand.isActive ? 'active' : 'inactive',
      createdAt: localBrand.createdAt,
    };
  }

  /**
   * Map array of LocalAgent brands to frontend Brand array
   */
  toBrands(localBrands: LocalBrand[]): Brand[] {
    return localBrands.map(b => this.toBrand(b));
  }

  /**
   * Map frontend Brand to LocalAgent CreateBrandRequest
   */
  toCreateRequest(brand: Partial<Brand>): CreateLocalBrandRequest {
    return {
      code: brand.code || this.generateBrandCode(),
      name: brand.name || 'New Brand',
      description: brand.description,
      imageUrl: brand.imageUrl,
    };
  }

  /**
   * Map frontend Brand changes to LocalAgent UpdateBrandRequest
   */
  toUpdateRequest(changes: Partial<Brand>): UpdateLocalBrandRequest {
    const request: UpdateLocalBrandRequest = {};

    if (changes.code !== undefined) request.code = changes.code;
    if (changes.name !== undefined) request.name = changes.name;
    if (changes.description !== undefined) request.description = changes.description;
    if (changes.imageUrl !== undefined) request.imageUrl = changes.imageUrl;
    if (changes.status !== undefined) request.isActive = changes.status === 'active';

    return request;
  }

  /**
   * Generate a unique brand code
   */
  private generateBrandCode(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    return `BRD-${timestamp}`;
  }
}
