import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BrandsState, brandsAdapter } from './brands.reducer';

/**
 * Feature Selector
 */
export const selectBrandsState = createFeatureSelector<BrandsState>('brands');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } =
  brandsAdapter.getSelectors();

export const selectBrandIds = createSelector(selectBrandsState, selectIds);
export const selectBrandEntities = createSelector(selectBrandsState, selectEntities);
export const selectAllBrands = createSelector(selectBrandsState, selectAll);
export const selectBrandsTotal = createSelector(selectBrandsState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectBrandsLoading = createSelector(
  selectBrandsState,
  (state) => state.isLoading
);

export const selectBrandsError = createSelector(
  selectBrandsState,
  (state) => state.error
);

/**
 * Single Brand Selectors
 */
export const selectSelectedBrandId = createSelector(
  selectBrandsState,
  (state) => state.selectedBrandId
);

export const selectSelectedBrand = createSelector(
  selectBrandEntities,
  selectSelectedBrandId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectBrandById = (id: string) =>
  createSelector(selectBrandEntities, (entities) => entities[id]);

/**
 * Search Results Selector
 */
export const selectBrandSearchResults = createSelector(
  selectBrandsState,
  (state) => state.searchResults
);

/**
 * Filter Selectors
 */
export const selectBrandFilters = createSelector(
  selectBrandsState,
  (state) => state.filters
);

export const selectFilteredBrands = createSelector(
  selectAllBrands,
  selectBrandFilters,
  (brands, filters) => {
    let filtered = [...brands];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.name.toLowerCase().includes(search) ||
          b.code?.toLowerCase().includes(search) ||
          b.description?.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((b) => b.status === filters.status);
    }

    return filtered;
  }
);

/**
 * Pagination Selectors
 */
export const selectBrandsPagination = createSelector(
  selectBrandsState,
  (state) => state.pagination
);

export const selectBrandsCurrentPage = createSelector(
  selectBrandsPagination,
  (pagination) => pagination.page
);

export const selectBrandsPageSize = createSelector(
  selectBrandsPagination,
  (pagination) => pagination.pageSize
);

export const selectBrandsTotalCount = createSelector(
  selectBrandsPagination,
  (pagination) => pagination.total
);

export const selectBrandsTotalPages = createSelector(
  selectBrandsPagination,
  (pagination) => pagination.totalPages
);

/**
 * Stats Selectors
 */
export const selectBrandsStats = createSelector(selectAllBrands, (brands) => ({
  total: brands.length,
  active: brands.filter((b) => b.status === 'active').length,
  inactive: brands.filter((b) => b.status === 'inactive').length,
}));
