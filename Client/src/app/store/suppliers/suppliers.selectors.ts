import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SuppliersState, suppliersAdapter } from './suppliers.reducer';

/**
 * Feature Selector
 */
export const selectSuppliersState = createFeatureSelector<SuppliersState>('suppliers');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } =
  suppliersAdapter.getSelectors();

export const selectSupplierIds = createSelector(selectSuppliersState, selectIds);
export const selectSupplierEntities = createSelector(selectSuppliersState, selectEntities);
export const selectAllSuppliers = createSelector(selectSuppliersState, selectAll);
export const selectSuppliersTotal = createSelector(selectSuppliersState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectSuppliersLoading = createSelector(
  selectSuppliersState,
  (state) => state.isLoading
);

export const selectSuppliersError = createSelector(
  selectSuppliersState,
  (state) => state.error
);

/**
 * Single Supplier Selectors
 */
export const selectSelectedSupplierId = createSelector(
  selectSuppliersState,
  (state) => state.selectedSupplierId
);

export const selectSelectedSupplier = createSelector(
  selectSupplierEntities,
  selectSelectedSupplierId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectSupplierById = (id: string) =>
  createSelector(selectSupplierEntities, (entities) => entities[id]);

/**
 * Search Results Selector
 */
export const selectSupplierSearchResults = createSelector(
  selectSuppliersState,
  (state) => state.searchResults
);

/**
 * Filter Selectors
 */
export const selectSupplierFilters = createSelector(
  selectSuppliersState,
  (state) => state.filters
);

export const selectFilteredSuppliers = createSelector(
  selectAllSuppliers,
  selectSupplierFilters,
  (suppliers, filters) => {
    let filtered = [...suppliers];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(search) ||
          s.email?.toLowerCase().includes(search) ||
          s.phone?.includes(search) ||
          s.code?.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((s) => s.status === filters.status);
    }

    if (filters.city) {
      filtered = filtered.filter((s) => s.city === filters.city);
    }

    if (filters.country) {
      filtered = filtered.filter((s) => s.country === filters.country);
    }

    return filtered;
  }
);

/**
 * Pagination Selectors
 */
export const selectSuppliersPagination = createSelector(
  selectSuppliersState,
  (state) => state.pagination
);

export const selectSuppliersCurrentPage = createSelector(
  selectSuppliersPagination,
  (pagination) => pagination.page
);

export const selectSuppliersPageSize = createSelector(
  selectSuppliersPagination,
  (pagination) => pagination.pageSize
);

export const selectSuppliersTotalCount = createSelector(
  selectSuppliersPagination,
  (pagination) => pagination.total
);

export const selectSuppliersTotalPages = createSelector(
  selectSuppliersPagination,
  (pagination) => pagination.totalPages
);

/**
 * Stats Selectors
 */
export const selectSuppliersStats = createSelector(selectAllSuppliers, (suppliers) => ({
  total: suppliers.length,
  active: suppliers.filter((s) => s.status === 'active').length,
  inactive: suppliers.filter((s) => s.status === 'inactive').length,
}));
