import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Supplier, SupplierFilters } from './suppliers.model';

/**
 * Suppliers Actions
 */
export const SuppliersActions = createActionGroup({
  source: 'Suppliers',
  events: {
    // Load Suppliers
    'Load Suppliers': props<{ page?: number; limit?: number }>(),
    'Load Suppliers Success': props<{ suppliers: Supplier[]; total: number }>(),
    'Load Suppliers Failure': props<{ error: string }>(),

    // Load Single Supplier
    'Load Supplier': props<{ id: string }>(),
    'Load Supplier Success': props<{ supplier: Supplier }>(),
    'Load Supplier Failure': props<{ error: string }>(),

    // Create Supplier
    'Create Supplier': props<{ supplier: Partial<Supplier> }>(),
    'Create Supplier Success': props<{ supplier: Supplier }>(),
    'Create Supplier Failure': props<{ error: string }>(),

    // Update Supplier
    'Update Supplier': props<{ id: string; changes: Partial<Supplier> }>(),
    'Update Supplier Success': props<{ supplier: Supplier }>(),
    'Update Supplier Failure': props<{ error: string }>(),

    // Delete Supplier
    'Delete Supplier': props<{ id: string }>(),
    'Delete Supplier Success': props<{ id: string }>(),
    'Delete Supplier Failure': props<{ error: string }>(),

    // Search & Filter
    'Set Filters': props<{ filters: SupplierFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Suppliers': props<{ query: string }>(),
    'Search Suppliers Success': props<{ suppliers: Supplier[] }>(),

    // Pagination
    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    // Selection
    'Select Supplier': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
