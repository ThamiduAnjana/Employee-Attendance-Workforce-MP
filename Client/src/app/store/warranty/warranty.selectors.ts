import { createFeatureSelector, createSelector } from '@ngrx/store';
import { WarrantyState, warrantyAdapter } from './warranty.reducer';

/**
 * Feature Selector
 */
export const selectWarrantyState = createFeatureSelector<WarrantyState>('warranty');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } =
  warrantyAdapter.getSelectors();

export const selectWarrantyIds = createSelector(selectWarrantyState, selectIds);
export const selectWarrantyEntities = createSelector(selectWarrantyState, selectEntities);
export const selectAllWarranties = createSelector(selectWarrantyState, selectAll);
export const selectWarrantiesTotal = createSelector(selectWarrantyState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectWarrantiesLoading = createSelector(
  selectWarrantyState,
  (state) => state.isLoading
);

export const selectWarrantiesError = createSelector(
  selectWarrantyState,
  (state) => state.error
);

/**
 * Single Warranty Selectors
 */
export const selectSelectedWarrantyId = createSelector(
  selectWarrantyState,
  (state) => state.selectedWarrantyId
);

export const selectSelectedWarranty = createSelector(
  selectWarrantyEntities,
  selectSelectedWarrantyId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectWarrantyById = (id: string) =>
  createSelector(selectWarrantyEntities, (entities) => entities[id]);

/**
 * Search Results Selector
 */
export const selectWarrantySearchResults = createSelector(
  selectWarrantyState,
  (state) => state.searchResults
);

/**
 * Filter Selectors
 */
export const selectWarrantyFilters = createSelector(
  selectWarrantyState,
  (state) => state.filters
);

export const selectFilteredWarranties = createSelector(
  selectAllWarranties,
  selectWarrantyFilters,
  (warranties, filters) => {
    let filtered = [...warranties];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (w) =>
          w.name.toLowerCase().includes(search) ||
          w.description?.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((w) => w.status === filters.status);
    }

    return filtered;
  }
);

/**
 * Pagination Selectors
 */
export const selectWarrantyPagination = createSelector(
  selectWarrantyState,
  (state) => state.pagination
);

export const selectWarrantiesCurrentPage = createSelector(
  selectWarrantyPagination,
  (pagination) => pagination.page
);

export const selectWarrantiesPageSize = createSelector(
  selectWarrantyPagination,
  (pagination) => pagination.pageSize
);

export const selectWarrantiesTotalCount = createSelector(
  selectWarrantyPagination,
  (pagination) => pagination.total
);

export const selectWarrantiesTotalPages = createSelector(
  selectWarrantyPagination,
  (pagination) => pagination.totalPages
);

/**
 * Stats Selectors
 */
export const selectWarrantiesStats = createSelector(selectAllWarranties, (warranties) => ({
  total: warranties.length,
  active: warranties.filter((w) => w.status === 'active').length,
  inactive: warranties.filter((w) => w.status === 'inactive').length,
}));
