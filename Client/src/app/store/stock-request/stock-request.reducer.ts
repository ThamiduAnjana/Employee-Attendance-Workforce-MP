import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { StockRequest, StockRequestFilters } from './stock-request.model';
import { StockRequestActions } from './stock-request.actions';

export interface StockRequestState extends EntityState<StockRequest> {
  selectedRequestId: string | null;
  filters: StockRequestFilters;
  searchResults: StockRequest[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  isLoading: boolean;
  error: string | null;
}

export const stockRequestAdapter: EntityAdapter<StockRequest> = createEntityAdapter<StockRequest>({
  selectId: (request) => request.id,
  sortComparer: (a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime(),
});

export const initialStockRequestState: StockRequestState = stockRequestAdapter.getInitialState({
  selectedRequestId: null,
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

export const stockRequestReducer = createReducer(
  initialStockRequestState,

  on(StockRequestActions.loadStockRequests, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(StockRequestActions.loadStockRequestsSuccess, (state, { requests, total }) =>
    stockRequestAdapter.setAll(requests, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(StockRequestActions.loadStockRequestsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(StockRequestActions.createStockRequestSuccess, (state, { request }) =>
    stockRequestAdapter.addOne(request, {
      ...state,
      selectedRequestId: request.id,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(StockRequestActions.createStockRequestFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(StockRequestActions.updateStockRequestSuccess, (state, { request }) =>
    stockRequestAdapter.updateOne(
      { id: request.id, changes: request },
      { ...state, isLoading: false }
    )
  ),

  on(StockRequestActions.updateStockRequestFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(StockRequestActions.approveStockRequestSuccess, (state, { request }) =>
    stockRequestAdapter.updateOne(
      { id: request.id, changes: request },
      { ...state, isLoading: false }
    )
  ),

  on(StockRequestActions.rejectStockRequestSuccess, (state, { request }) =>
    stockRequestAdapter.updateOne(
      { id: request.id, changes: request },
      { ...state, isLoading: false }
    )
  ),

  on(StockRequestActions.deleteStockRequestSuccess, (state, { id }) =>
    stockRequestAdapter.removeOne(id, {
      ...state,
      selectedRequestId: state.selectedRequestId === id ? null : state.selectedRequestId,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(StockRequestActions.deleteStockRequestFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(StockRequestActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(StockRequestActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  on(StockRequestActions.searchStockRequestsSuccess, (state, { requests }) => ({
    ...state,
    searchResults: requests,
  })),

  on(StockRequestActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(StockRequestActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  on(StockRequestActions.selectStockRequest, (state, { id }) => ({
    ...state,
    selectedRequestId: id,
  })),

  on(StockRequestActions.clearSelection, (state) => ({
    ...state,
    selectedRequestId: null,
  })),

  on(StockRequestActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
