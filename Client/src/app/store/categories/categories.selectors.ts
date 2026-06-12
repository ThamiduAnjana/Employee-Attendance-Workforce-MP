import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CategoriesState, categoriesAdapter } from './categories.reducer';

/**
 * Feature Selector
 */
export const selectCategoriesState = createFeatureSelector<CategoriesState>('categories');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } =
  categoriesAdapter.getSelectors();

export const selectCategoryIds = createSelector(selectCategoriesState, selectIds);
export const selectCategoryEntities = createSelector(selectCategoriesState, selectEntities);
export const selectAllCategories = createSelector(selectCategoriesState, selectAll);
export const selectCategoriesTotal = createSelector(selectCategoriesState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectCategoriesLoading = createSelector(
  selectCategoriesState,
  (state) => state.isLoading
);

export const selectCategoriesError = createSelector(
  selectCategoriesState,
  (state) => state.error
);

/**
 * Single Category Selectors
 */
export const selectSelectedCategoryId = createSelector(
  selectCategoriesState,
  (state) => state.selectedCategoryId
);

export const selectSelectedCategory = createSelector(
  selectCategoryEntities,
  selectSelectedCategoryId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectCategoryById = (id: string) =>
  createSelector(selectCategoryEntities, (entities) => entities[id]);

/**
 * Search Results Selector
 */
export const selectCategorySearchResults = createSelector(
  selectCategoriesState,
  (state) => state.searchResults
);

/**
 * Filter Selectors
 */
export const selectCategoryFilters = createSelector(
  selectCategoriesState,
  (state) => state.filters
);

export const selectFilteredCategories = createSelector(
  selectAllCategories,
  selectCategoryFilters,
  (categories, filters) => {
    let filtered = [...categories];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(search) ||
          c.slug.toLowerCase().includes(search) ||
          c.description?.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((c) => c.status === filters.status);
    }

    if (filters.parentCategoryId) {
      filtered = filtered.filter((c) => c.parentCategoryId === filters.parentCategoryId);
    }

    return filtered;
  }
);

/**
 * Pagination Selectors
 */
export const selectCategoriesPagination = createSelector(
  selectCategoriesState,
  (state) => state.pagination
);

export const selectCategoriesCurrentPage = createSelector(
  selectCategoriesPagination,
  (pagination) => pagination.page
);

export const selectCategoriesPageSize = createSelector(
  selectCategoriesPagination,
  (pagination) => pagination.pageSize
);

export const selectCategoriesTotalCount = createSelector(
  selectCategoriesPagination,
  (pagination) => pagination.total
);

export const selectCategoriesTotalPages = createSelector(
  selectCategoriesPagination,
  (pagination) => pagination.totalPages
);

/**
 * Stats Selectors
 */
export const selectCategoriesStats = createSelector(selectAllCategories, (categories) => ({
  total: categories.length,
  active: categories.filter((c) => c.status === 'active').length,
  inactive: categories.filter((c) => c.status === 'inactive').length,
}));

/**
 * Parent Categories Selector (for dropdowns)
 */
export const selectParentCategories = createSelector(
  selectAllCategories,
  (categories) => categories.filter((c) => !c.parentCategoryId)
);
