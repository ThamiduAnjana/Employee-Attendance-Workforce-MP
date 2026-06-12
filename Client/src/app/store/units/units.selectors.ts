import { createFeatureSelector, createSelector } from '@ngrx/store';
import { UnitsState, unitsAdapter } from './units.reducer';

/**
 * Feature Selector
 */
export const selectUnitsState = createFeatureSelector<UnitsState>('units');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } =
  unitsAdapter.getSelectors();

export const selectUnitIds = createSelector(selectUnitsState, selectIds);
export const selectUnitEntities = createSelector(selectUnitsState, selectEntities);
export const selectAllUnits = createSelector(selectUnitsState, selectAll);
export const selectUnitsTotal = createSelector(selectUnitsState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectUnitsLoading = createSelector(
  selectUnitsState,
  (state) => state.isLoading
);

export const selectUnitsError = createSelector(
  selectUnitsState,
  (state) => state.error
);

/**
 * Single Unit Selectors
 */
export const selectSelectedUnitId = createSelector(
  selectUnitsState,
  (state) => state.selectedUnitId
);

export const selectSelectedUnit = createSelector(
  selectUnitEntities,
  selectSelectedUnitId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectUnitById = (id: string) =>
  createSelector(selectUnitEntities, (entities) => entities[id]);

/**
 * Search Results Selector
 */
export const selectUnitSearchResults = createSelector(
  selectUnitsState,
  (state) => state.searchResults
);

/**
 * Filter Selectors
 */
export const selectUnitFilters = createSelector(
  selectUnitsState,
  (state) => state.filters
);

export const selectFilteredUnits = createSelector(
  selectAllUnits,
  selectUnitFilters,
  (units, filters) => {
    let filtered = [...units];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.name.toLowerCase().includes(search) ||
          u.code.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((u) => u.status === filters.status);
    }

    return filtered;
  }
);

/**
 * Pagination Selectors
 */
export const selectUnitsPagination = createSelector(
  selectUnitsState,
  (state) => state.pagination
);

export const selectUnitsCurrentPage = createSelector(
  selectUnitsPagination,
  (pagination) => pagination.page
);

export const selectUnitsPageSize = createSelector(
  selectUnitsPagination,
  (pagination) => pagination.pageSize
);

export const selectUnitsTotalCount = createSelector(
  selectUnitsPagination,
  (pagination) => pagination.total
);

export const selectUnitsTotalPages = createSelector(
  selectUnitsPagination,
  (pagination) => pagination.totalPages
);

/**
 * Stats Selectors
 */
export const selectUnitsStats = createSelector(selectAllUnits, (units) => ({
  total: units.length,
  active: units.filter((u) => u.status === 'active').length,
  inactive: units.filter((u) => u.status === 'inactive').length,
}));
