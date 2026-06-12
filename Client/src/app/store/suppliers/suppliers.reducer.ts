import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Supplier, SupplierFilters } from './suppliers.model';
import { SuppliersActions } from './suppliers.actions';

/**
 * Suppliers State Interface
 */
export interface SuppliersState extends EntityState<Supplier> {
  selectedSupplierId: string | null;
  filters: SupplierFilters;
  searchResults: Supplier[];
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
export const suppliersAdapter: EntityAdapter<Supplier> = createEntityAdapter<Supplier>({
  selectId: (supplier) => supplier.id,
  sortComparer: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
});

/**
 * Initial State
 */
export const initialSuppliersState: SuppliersState = suppliersAdapter.getInitialState({
  selectedSupplierId: null,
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
 * Suppliers Reducer
 */
export const suppliersReducer = createReducer(
  initialSuppliersState,

  // Load Suppliers
  on(SuppliersActions.loadSuppliers, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(SuppliersActions.loadSuppliersSuccess, (state, { suppliers, total }) =>
    suppliersAdapter.setAll(suppliers, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(SuppliersActions.loadSuppliersFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single Supplier
  on(SuppliersActions.loadSupplier, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(SuppliersActions.loadSupplierSuccess, (state, { supplier }) =>
    suppliersAdapter.upsertOne(supplier, {
      ...state,
      selectedSupplierId: supplier.id,
      isLoading: false,
    })
  ),

  on(SuppliersActions.loadSupplierFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Create Supplier
  on(SuppliersActions.createSupplier, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(SuppliersActions.createSupplierSuccess, (state, { supplier }) =>
    suppliersAdapter.addOne(supplier, {
      ...state,
      selectedSupplierId: supplier.id,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(SuppliersActions.createSupplierFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Update Supplier
  on(SuppliersActions.updateSupplier, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(SuppliersActions.updateSupplierSuccess, (state, { supplier }) =>
    suppliersAdapter.updateOne(
      { id: supplier.id, changes: supplier },
      { ...state, isLoading: false }
    )
  ),

  on(SuppliersActions.updateSupplierFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Delete Supplier
  on(SuppliersActions.deleteSupplier, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(SuppliersActions.deleteSupplierSuccess, (state, { id }) =>
    suppliersAdapter.removeOne(id, {
      ...state,
      selectedSupplierId:
        state.selectedSupplierId === id ? null : state.selectedSupplierId,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(SuppliersActions.deleteSupplierFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Filters
  on(SuppliersActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(SuppliersActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  // Search
  on(SuppliersActions.searchSuppliersSuccess, (state, { suppliers }) => ({
    ...state,
    searchResults: suppliers,
  })),

  // Pagination
  on(SuppliersActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(SuppliersActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  // Selection
  on(SuppliersActions.selectSupplier, (state, { id }) => ({
    ...state,
    selectedSupplierId: id,
  })),

  on(SuppliersActions.clearSelection, (state) => ({
    ...state,
    selectedSupplierId: null,
  })),

  // Clear Error
  on(SuppliersActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
