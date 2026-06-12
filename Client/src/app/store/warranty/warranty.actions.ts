import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Warranty, WarrantyFilters } from './warranty.model';

/**
 * Warranty Actions
 */
export const WarrantyActions = createActionGroup({
  source: 'Warranty',
  events: {
    // Load Warranties
    'Load Warranties': props<{ page?: number; limit?: number }>(),
    'Load Warranties Success': props<{ warranties: Warranty[]; total: number }>(),
    'Load Warranties Failure': props<{ error: string }>(),

    // Load Single Warranty
    'Load Warranty': props<{ id: string }>(),
    'Load Warranty Success': props<{ warranty: Warranty }>(),
    'Load Warranty Failure': props<{ error: string }>(),

    // Create Warranty
    'Create Warranty': props<{ warranty: Partial<Warranty> }>(),
    'Create Warranty Success': props<{ warranty: Warranty }>(),
    'Create Warranty Failure': props<{ error: string }>(),

    // Update Warranty
    'Update Warranty': props<{ id: string; changes: Partial<Warranty> }>(),
    'Update Warranty Success': props<{ warranty: Warranty }>(),
    'Update Warranty Failure': props<{ error: string }>(),

    // Delete Warranty
    'Delete Warranty': props<{ id: string }>(),
    'Delete Warranty Success': props<{ id: string }>(),
    'Delete Warranty Failure': props<{ error: string }>(),

    // Search & Filter
    'Set Filters': props<{ filters: WarrantyFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Warranties': props<{ query: string }>(),
    'Search Warranties Success': props<{ warranties: Warranty[] }>(),

    // Pagination
    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    // Selection
    'Select Warranty': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
