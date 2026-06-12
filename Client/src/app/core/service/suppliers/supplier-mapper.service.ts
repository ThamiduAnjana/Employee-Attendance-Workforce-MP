import { Injectable } from '@angular/core';
import { Supplier } from '../../../store/suppliers/suppliers.model';
import { LocalSupplier, CreateLocalSupplierRequest, UpdateLocalSupplierRequest } from '../../../store/suppliers/local-supplier.model';

/**
 * Service to map between LocalAgent DTOs and frontend Supplier model
 */
@Injectable({
  providedIn: 'root'
})
export class SupplierMapperService {

  /**
   * Map LocalAgent supplier to frontend Supplier model
   */
  toSupplier(localSupplier: LocalSupplier): Supplier {
    return {
      id: localSupplier.serverId.toString(),
      code: localSupplier.code,
      name: localSupplier.name,
      email: localSupplier.email,
      phone: localSupplier.phone,
      address: localSupplier.address,
      city: localSupplier.city,
      country: localSupplier.country,
      status: localSupplier.isActive ? 'active' : 'inactive',
    };
  }

  /**
   * Map array of LocalAgent suppliers to frontend Supplier array
   */
  toSuppliers(localSuppliers: LocalSupplier[]): Supplier[] {
    return localSuppliers.map(s => this.toSupplier(s));
  }

  /**
   * Map frontend Supplier to LocalAgent CreateSupplierRequest
   */
  toCreateRequest(supplier: Partial<Supplier>): CreateLocalSupplierRequest {
    return {
      code: supplier.code || this.generateSupplierCode(),
      name: supplier.name || 'New Supplier',
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      city: supplier.city,
      country: supplier.country,
    };
  }

  /**
   * Map frontend Supplier changes to LocalAgent UpdateSupplierRequest
   */
  toUpdateRequest(changes: Partial<Supplier>): UpdateLocalSupplierRequest {
    const request: UpdateLocalSupplierRequest = {};

    if (changes.code !== undefined) request.code = changes.code;
    if (changes.name !== undefined) request.name = changes.name;
    if (changes.phone !== undefined) request.phone = changes.phone;
    if (changes.email !== undefined) request.email = changes.email;
    if (changes.address !== undefined) request.address = changes.address;
    if (changes.city !== undefined) request.city = changes.city;
    if (changes.country !== undefined) request.country = changes.country;
    if (changes.status !== undefined) request.isActive = changes.status === 'active';

    return request;
  }

  /**
   * Generate a unique supplier code
   */
  private generateSupplierCode(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    return `SUP-${timestamp}`;
  }
}
