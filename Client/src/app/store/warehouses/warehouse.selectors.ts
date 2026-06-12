import { createFeatureSelector, createSelector } from '@ngrx/store';
import { WarehousesState, warehousesAdapter } from './warehouse.reducer';

/**
 * Feature Selector
 */
export const selectWarehousesState = createFeatureSelector<WarehousesState>('warehouses');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } =
  warehousesAdapter.getSelectors();

export const selectWarehouseIds = createSelector(selectWarehousesState, selectIds);
export const selectWarehouseEntities = createSelector(selectWarehousesState, selectEntities);
export const selectAllWarehouses = createSelector(selectWarehousesState, selectAll);
export const selectWarehousesTotal = createSelector(selectWarehousesState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectWarehousesLoading = createSelector(
  selectWarehousesState,
  (state) => state.isLoading
);

export const selectWarehousesError = createSelector(
  selectWarehousesState,
  (state) => state.error
);

/**
 * Single Warehouse Selectors
 */
export const selectSelectedWarehouseId = createSelector(
  selectWarehousesState,
  (state) => state.selectedWarehouseId
);

export const selectSelectedWarehouse = createSelector(
  selectWarehouseEntities,
  selectSelectedWarehouseId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectWarehouseById = (id: string) =>
  createSelector(selectWarehouseEntities, (entities) => entities[id]);

/**
 * Search Results Selector
 */
export const selectWarehouseSearchResults = createSelector(
  selectWarehousesState,
  (state) => state.searchResults
);

/**
 * Filter Selectors
 */
export const selectWarehouseFilters = createSelector(
  selectWarehousesState,
  (state) => state.filters
);

export const selectFilteredWarehouses = createSelector(
  selectAllWarehouses,
  selectWarehouseFilters,
  (warehouses, filters) => {
    let filtered = [...warehouses];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (w) =>
          w.name.toLowerCase().includes(search) ||
          w.code?.toLowerCase().includes(search) ||
          w.address?.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((w) => w.status === filters.status);
    }

    if (filters.branchId) {
      filtered = filtered.filter((w) => w.branchId === filters.branchId);
    }

    return filtered;
  }
);

/**
 * Pagination Selectors
 */
export const selectWarehousesPagination = createSelector(
  selectWarehousesState,
  (state) => state.pagination
);

export const selectWarehousesCurrentPage = createSelector(
  selectWarehousesPagination,
  (pagination) => pagination.page
);

export const selectWarehousesPageSize = createSelector(
  selectWarehousesPagination,
  (pagination) => pagination.pageSize
);

export const selectWarehousesTotalCount = createSelector(
  selectWarehousesPagination,
  (pagination) => pagination.total
);

export const selectWarehousesTotalPages = createSelector(
  selectWarehousesPagination,
  (pagination) => pagination.totalPages
);

/**
 * Stats Selectors
 */
export const selectWarehousesStats = createSelector(selectAllWarehouses, (warehouses) => ({
  total: warehouses.length,
  active: warehouses.filter((w) => w.status === 'active').length,
  inactive: warehouses.filter((w) => w.status === 'inactive').length,
}));
