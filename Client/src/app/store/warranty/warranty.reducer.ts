import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Warranty, WarrantyFilters } from './warranty.model';
import { WarrantyActions } from './warranty.actions';

/**
 * Warranty State Interface
 */
export interface WarrantyState extends EntityState<Warranty> {
  selectedWarrantyId: string | null;
  filters: WarrantyFilters;
  searchResults: Warranty[];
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
export const warrantyAdapter: EntityAdapter<Warranty> = createEntityAdapter<Warranty>({
  selectId: (warranty) => warranty.id,
  sortComparer: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
});

/**
 * Initial State
 */
export const initialWarrantyState: WarrantyState = warrantyAdapter.getInitialState({
  selectedWarrantyId: null,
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
 * Warranty Reducer
 */
export const warrantyReducer = createReducer(
  initialWarrantyState,

  // Load Warranties
  on(WarrantyActions.loadWarranties, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(WarrantyActions.loadWarrantiesSuccess, (state, { warranties, total }) =>
    warrantyAdapter.setAll(warranties, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(WarrantyActions.loadWarrantiesFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single Warranty
  on(WarrantyActions.loadWarranty, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(WarrantyActions.loadWarrantySuccess, (state, { warranty }) =>
    warrantyAdapter.upsertOne(warranty, {
      ...state,
      selectedWarrantyId: warranty.id,
      isLoading: false,
    })
  ),

  on(WarrantyActions.loadWarrantyFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Create Warranty
  on(WarrantyActions.createWarranty, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(WarrantyActions.createWarrantySuccess, (state, { warranty }) =>
    warrantyAdapter.addOne(warranty, {
      ...state,
      selectedWarrantyId: warranty.id,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(WarrantyActions.createWarrantyFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Update Warranty
  on(WarrantyActions.updateWarranty, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(WarrantyActions.updateWarrantySuccess, (state, { warranty }) =>
    warrantyAdapter.updateOne(
      { id: warranty.id, changes: warranty },
      { ...state, isLoading: false }
    )
  ),

  on(WarrantyActions.updateWarrantyFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Delete Warranty
  on(WarrantyActions.deleteWarranty, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(WarrantyActions.deleteWarrantySuccess, (state, { id }) =>
    warrantyAdapter.removeOne(id, {
      ...state,
      selectedWarrantyId: state.selectedWarrantyId === id ? null : state.selectedWarrantyId,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(WarrantyActions.deleteWarrantyFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Filters
  on(WarrantyActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(WarrantyActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  // Search
  on(WarrantyActions.searchWarrantiesSuccess, (state, { warranties }) => ({
    ...state,
    searchResults: warranties,
  })),

  // Pagination
  on(WarrantyActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(WarrantyActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  // Selection
  on(WarrantyActions.selectWarranty, (state, { id }) => ({
    ...state,
    selectedWarrantyId: id,
  })),

  on(WarrantyActions.clearSelection, (state) => ({
    ...state,
    selectedWarrantyId: null,
  })),

  // Clear Error
  on(WarrantyActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
