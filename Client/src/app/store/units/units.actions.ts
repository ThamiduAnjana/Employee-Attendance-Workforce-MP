import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Unit, UnitFilters } from './units.model';

/**
 * Units Actions
 */
export const UnitsActions = createActionGroup({
  source: 'Units',
  events: {
    // Load Units
    'Load Units': props<{ page?: number; limit?: number }>(),
    'Load Units Success': props<{ units: Unit[]; total: number }>(),
    'Load Units Failure': props<{ error: string }>(),

    // Load Single Unit
    'Load Unit': props<{ id: string }>(),
    'Load Unit Success': props<{ unit: Unit }>(),
    'Load Unit Failure': props<{ error: string }>(),

    // Create Unit
    'Create Unit': props<{ unit: Partial<Unit> }>(),
    'Create Unit Success': props<{ unit: Unit }>(),
    'Create Unit Failure': props<{ error: string }>(),

    // Update Unit
    'Update Unit': props<{ id: string; changes: Partial<Unit> }>(),
    'Update Unit Success': props<{ unit: Unit }>(),
    'Update Unit Failure': props<{ error: string }>(),

    // Delete Unit
    'Delete Unit': props<{ id: string }>(),
    'Delete Unit Success': props<{ id: string }>(),
    'Delete Unit Failure': props<{ error: string }>(),

    // Search & Filter
    'Set Filters': props<{ filters: UnitFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Units': props<{ query: string }>(),
    'Search Units Success': props<{ units: Unit[] }>(),

    // Pagination
    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    // Selection
    'Select Unit': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
