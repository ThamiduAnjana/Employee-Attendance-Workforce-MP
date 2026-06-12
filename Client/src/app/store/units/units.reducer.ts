import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Unit, UnitFilters } from './units.model';
import { UnitsActions } from './units.actions';

/**
 * Units State Interface
 */
export interface UnitsState extends EntityState<Unit> {
  selectedUnitId: string | null;
  filters: UnitFilters;
  searchResults: Unit[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  isLoading: boolean;
  error: string | null;
}

/**
 * Entity Adapter
 */
export const unitsAdapter: EntityAdapter<Unit> = createEntityAdapter<Unit>({
  selectId: (unit) => unit.id,
  sortComparer: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
});

/**
 * Initial State
 */
export const initialUnitsState: UnitsState = unitsAdapter.getInitialState({
  selectedUnitId: null,
  filters: {},
  searchResults: [],
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  },
  isLoading: false,
  error: null,
});

/**
 * Units Reducer
 */
export const unitsReducer = createReducer(
  initialUnitsState,

  // Load Units
  on(UnitsActions.loadUnits, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(UnitsActions.loadUnitsSuccess, (state, { units, total }) =>
    unitsAdapter.setAll(units, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(UnitsActions.loadUnitsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single Unit
  on(UnitsActions.loadUnit, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(UnitsActions.loadUnitSuccess, (state, { unit }) =>
    unitsAdapter.upsertOne(unit, {
      ...state,
      selectedUnitId: unit.id,
      isLoading: false,
    })
  ),

  on(UnitsActions.loadUnitFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Create Unit
  on(UnitsActions.createUnit, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(UnitsActions.createUnitSuccess, (state, { unit }) =>
    unitsAdapter.addOne(unit, {
      ...state,
      selectedUnitId: unit.id,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(UnitsActions.createUnitFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Update Unit
  on(UnitsActions.updateUnit, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(UnitsActions.updateUnitSuccess, (state, { unit }) =>
    unitsAdapter.updateOne(
      { id: unit.id, changes: unit },
      { ...state, isLoading: false }
    )
  ),

  on(UnitsActions.updateUnitFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Delete Unit
  on(UnitsActions.deleteUnit, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(UnitsActions.deleteUnitSuccess, (state, { id }) =>
    unitsAdapter.removeOne(id, {
      ...state,
      selectedUnitId:
        state.selectedUnitId === id ? null : state.selectedUnitId,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(UnitsActions.deleteUnitFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Filters
  on(UnitsActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(UnitsActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  // Search
  on(UnitsActions.searchUnitsSuccess, (state, { units }) => ({
    ...state,
    searchResults: units,
  })),

  // Pagination
  on(UnitsActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(UnitsActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  // Selection
  on(UnitsActions.selectUnit, (state, { id }) => ({
    ...state,
    selectedUnitId: id,
  })),

  on(UnitsActions.clearSelection, (state) => ({
    ...state,
    selectedUnitId: null,
  })),

  // Clear Error
  on(UnitsActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
