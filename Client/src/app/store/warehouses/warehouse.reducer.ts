import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Warehouse, WarehouseFilters } from './warehouse.model';
import { WarehouseActions } from './warehouse.actions';

/**
 * Warehouses State Interface
 */
export interface WarehousesState extends EntityState<Warehouse> {
  selectedWarehouseId: string | null;
  filters: WarehouseFilters;
  searchResults: Warehouse[];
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
export const warehousesAdapter: EntityAdapter<Warehouse> = createEntityAdapter<Warehouse>({
  selectId: (warehouse) => warehouse.id,
  sortComparer: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
});

/**
 * Initial State
 */
export const initialWarehousesState: WarehousesState = warehousesAdapter.getInitialState({
  selectedWarehouseId: null,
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
 * Warehouses Reducer
 */
export const warehousesReducer = createReducer(
  initialWarehousesState,

  // Load Warehouses
  on(WarehouseActions.loadWarehouses, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(WarehouseActions.loadWarehousesSuccess, (state, { warehouses, total }) =>
    warehousesAdapter.setAll(warehouses, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(WarehouseActions.loadWarehousesFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single Warehouse
  on(WarehouseActions.loadWarehouse, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(WarehouseActions.loadWarehouseSuccess, (state, { warehouse }) =>
    warehousesAdapter.upsertOne(warehouse, {
      ...state,
      selectedWarehouseId: warehouse.id,
      isLoading: false,
    })
  ),

  on(WarehouseActions.loadWarehouseFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Create Warehouse
  on(WarehouseActions.createWarehouse, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(WarehouseActions.createWarehouseSuccess, (state, { warehouse }) =>
    warehousesAdapter.addOne(warehouse, {
      ...state,
      selectedWarehouseId: warehouse.id,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(WarehouseActions.createWarehouseFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Update Warehouse
  on(WarehouseActions.updateWarehouse, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(WarehouseActions.updateWarehouseSuccess, (state, { warehouse }) =>
    warehousesAdapter.updateOne(
      { id: warehouse.id, changes: warehouse },
      { ...state, isLoading: false }
    )
  ),

  on(WarehouseActions.updateWarehouseFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Delete Warehouse
  on(WarehouseActions.deleteWarehouse, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(WarehouseActions.deleteWarehouseSuccess, (state, { id }) =>
    warehousesAdapter.removeOne(id, {
      ...state,
      selectedWarehouseId:
        state.selectedWarehouseId === id ? null : state.selectedWarehouseId,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(WarehouseActions.deleteWarehouseFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Filters
  on(WarehouseActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(WarehouseActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  // Search
  on(WarehouseActions.searchWarehousesSuccess, (state, { warehouses }) => ({
    ...state,
    searchResults: warehouses,
  })),

  // Pagination
  on(WarehouseActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(WarehouseActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  // Selection
  on(WarehouseActions.selectWarehouse, (state, { id }) => ({
    ...state,
    selectedWarehouseId: id,
  })),

  on(WarehouseActions.clearSelection, (state) => ({
    ...state,
    selectedWarehouseId: null,
  })),

  // Clear Error
  on(WarehouseActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
