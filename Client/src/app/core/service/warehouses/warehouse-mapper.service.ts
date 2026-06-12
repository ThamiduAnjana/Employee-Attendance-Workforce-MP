import { Injectable } from '@angular/core';
import { Warehouse } from '../../../store/warehouses/warehouse.model';
import { LocalWarehouse, CreateLocalWarehouseRequest, UpdateLocalWarehouseRequest } from '../../../store/warehouses/local-warehouse.model';

/**
 * Service to map between LocalAgent DTOs and frontend Warehouse model
 */
@Injectable({
  providedIn: 'root'
})
export class WarehouseMapperService {

  /**
   * Map LocalAgent warehouse to frontend Warehouse model
   */
  toWarehouse(localWarehouse: LocalWarehouse): Warehouse {
    return {
      id: localWarehouse.serverId.toString(),
      code: localWarehouse.code,
      name: localWarehouse.name,
      address: localWarehouse.address,
      branchId: localWarehouse.branchId?.toString(),
      branchName: localWarehouse.branchName,
      status: localWarehouse.isActive ? 'active' : 'inactive',
    };
  }

  /**
   * Map array of LocalAgent warehouses to frontend Warehouse array
   */
  toWarehouses(localWarehouses: LocalWarehouse[]): Warehouse[] {
    return localWarehouses.map(w => this.toWarehouse(w));
  }

  /**
   * Map frontend Warehouse to LocalAgent CreateWarehouseRequest
   */
  toCreateRequest(warehouse: Partial<Warehouse>): CreateLocalWarehouseRequest {
    return {
      code: warehouse.code || this.generateWarehouseCode(),
      name: warehouse.name || 'New Warehouse',
      address: warehouse.address,
      branchId: warehouse.branchId ? parseInt(warehouse.branchId, 10) : 0,
    };
  }

  /**
   * Map frontend Warehouse changes to LocalAgent UpdateWarehouseRequest
   */
  toUpdateRequest(changes: Partial<Warehouse>): UpdateLocalWarehouseRequest {
    const request: UpdateLocalWarehouseRequest = {};

    if (changes.code !== undefined) request.code = changes.code;
    if (changes.name !== undefined) request.name = changes.name;
    if (changes.address !== undefined) request.address = changes.address;
    if (changes.branchId !== undefined) request.branchId = parseInt(changes.branchId, 10);
    if (changes.status !== undefined) request.isActive = changes.status === 'active';

    return request;
  }

  /**
   * Generate a unique warehouse code
   */
  private generateWarehouseCode(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    return `WH-${timestamp}`;
  }
}
