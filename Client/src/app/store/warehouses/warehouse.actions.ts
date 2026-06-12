import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Warehouse, WarehouseFilters } from './warehouse.model';

/**
 * Warehouse Actions
 */
export const WarehouseActions = createActionGroup({
  source: 'Warehouses',
  events: {
    // Load Warehouses
    'Load Warehouses': props<{ page?: number; limit?: number }>(),
    'Load Warehouses Success': props<{ warehouses: Warehouse[]; total: number }>(),
    'Load Warehouses Failure': props<{ error: string }>(),

    // Load Single Warehouse
    'Load Warehouse': props<{ id: string }>(),
    'Load Warehouse Success': props<{ warehouse: Warehouse }>(),
    'Load Warehouse Failure': props<{ error: string }>(),

    // Create Warehouse
    'Create Warehouse': props<{ warehouse: Partial<Warehouse> }>(),
    'Create Warehouse Success': props<{ warehouse: Warehouse }>(),
    'Create Warehouse Failure': props<{ error: string }>(),

    // Update Warehouse
    'Update Warehouse': props<{ id: string; changes: Partial<Warehouse> }>(),
    'Update Warehouse Success': props<{ warehouse: Warehouse }>(),
    'Update Warehouse Failure': props<{ error: string }>(),

    // Delete Warehouse
    'Delete Warehouse': props<{ id: string }>(),
    'Delete Warehouse Success': props<{ id: string }>(),
    'Delete Warehouse Failure': props<{ error: string }>(),

    // Search & Filter
    'Set Filters': props<{ filters: WarehouseFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Warehouses': props<{ query: string }>(),
    'Search Warehouses Success': props<{ warehouses: Warehouse[] }>(),

    // Pagination
    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    // Selection
    'Select Warehouse': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
