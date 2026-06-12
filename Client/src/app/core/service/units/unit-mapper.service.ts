import { Injectable } from '@angular/core';
import { Unit } from '../../../store/units/units.model';
import { LocalUnit, CreateLocalUnitRequest, UpdateLocalUnitRequest } from '../../../store/units/local-unit.model';

/**
 * Service to map between LocalAgent DTOs and frontend Unit model
 */
@Injectable({
  providedIn: 'root'
})
export class UnitMapperService {

  /**
   * Map LocalAgent unit to frontend Unit model
   */
  toUnit(localUnit: LocalUnit): Unit {
    return {
      id: localUnit.serverId.toString(),
      code: localUnit.code,
      name: localUnit.name,
      status: localUnit.isActive ? 'active' : 'inactive',
      createdAt: localUnit.createdAt,
    };
  }

  /**
   * Map array of LocalAgent units to frontend Unit array
   */
  toUnits(localUnits: LocalUnit[]): Unit[] {
    return localUnits.map(u => this.toUnit(u));
  }

  /**
   * Map frontend Unit to LocalAgent CreateUomRequest
   */
  toCreateRequest(unit: Partial<Unit>): CreateLocalUnitRequest {
    return {
      code: unit.code || this.generateUnitCode(),
      name: unit.name || 'New Unit',
    };
  }

  /**
   * Map frontend Unit changes to LocalAgent UpdateUomRequest
   */
  toUpdateRequest(changes: Partial<Unit>): UpdateLocalUnitRequest {
    const request: UpdateLocalUnitRequest = {};

    if (changes.code !== undefined) request.code = changes.code;
    if (changes.name !== undefined) request.name = changes.name;
    if (changes.status !== undefined) request.isActive = changes.status === 'active';

    return request;
  }

  /**
   * Generate a unique unit code
   */
  private generateUnitCode(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    return `UOM-${timestamp}`;
  }
}
