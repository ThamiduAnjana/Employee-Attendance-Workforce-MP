import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Brand, BrandFilters } from './brands.model';

/**
 * Brands Actions
 */
export const BrandsActions = createActionGroup({
  source: 'Brands',
  events: {
    // Load Brands
    'Load Brands': props<{ page?: number; limit?: number }>(),
    'Load Brands Success': props<{ brands: Brand[]; total: number }>(),
    'Load Brands Failure': props<{ error: string }>(),

    // Load Single Brand
    'Load Brand': props<{ id: string }>(),
    'Load Brand Success': props<{ brand: Brand }>(),
    'Load Brand Failure': props<{ error: string }>(),

    // Create Brand
    'Create Brand': props<{ brand: Partial<Brand> }>(),
    'Create Brand Success': props<{ brand: Brand }>(),
    'Create Brand Failure': props<{ error: string }>(),

    // Update Brand
    'Update Brand': props<{ id: string; changes: Partial<Brand> }>(),
    'Update Brand Success': props<{ brand: Brand }>(),
    'Update Brand Failure': props<{ error: string }>(),

    // Delete Brand
    'Delete Brand': props<{ id: string }>(),
    'Delete Brand Success': props<{ id: string }>(),
    'Delete Brand Failure': props<{ error: string }>(),

    // Search & Filter
    'Set Filters': props<{ filters: BrandFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Brands': props<{ query: string }>(),
    'Search Brands Success': props<{ brands: Brand[] }>(),

    // Pagination
    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    // Selection
    'Select Brand': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
