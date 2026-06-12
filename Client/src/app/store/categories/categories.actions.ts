import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Category, CategoryFilters } from './categories.model';

/**
 * Categories Actions
 */
export const CategoriesActions = createActionGroup({
  source: 'Categories',
  events: {
    // Load Categories
    'Load Categories': props<{ page?: number; limit?: number }>(),
    'Load Categories Success': props<{ categories: Category[]; total: number }>(),
    'Load Categories Failure': props<{ error: string }>(),

    // Load Single Category
    'Load Category': props<{ id: string }>(),
    'Load Category Success': props<{ category: Category }>(),
    'Load Category Failure': props<{ error: string }>(),

    // Create Category
    'Create Category': props<{ category: Partial<Category> }>(),
    'Create Category Success': props<{ category: Category }>(),
    'Create Category Failure': props<{ error: string }>(),

    // Update Category
    'Update Category': props<{ id: string; changes: Partial<Category> }>(),
    'Update Category Success': props<{ category: Category }>(),
    'Update Category Failure': props<{ error: string }>(),

    // Delete Category
    'Delete Category': props<{ id: string }>(),
    'Delete Category Success': props<{ id: string }>(),
    'Delete Category Failure': props<{ error: string }>(),

    // Search & Filter
    'Set Filters': props<{ filters: CategoryFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Categories': props<{ query: string }>(),
    'Search Categories Success': props<{ categories: Category[] }>(),

    // Pagination
    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    // Selection
    'Select Category': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
