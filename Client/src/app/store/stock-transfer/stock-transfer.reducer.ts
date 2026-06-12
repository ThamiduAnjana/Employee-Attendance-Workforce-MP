import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { StockTransfer, StockTransferFilters } from './stock-transfer.model';
import { StockTransferActions } from './stock-transfer.actions';

export interface StockTransferState extends EntityState<StockTransfer> {
  selectedTransferId: string | null;
  filters: StockTransferFilters;
  searchResults: StockTransfer[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  isLoading: boolean;
  error: string | null;
}

export const stockTransferAdapter: EntityAdapter<StockTransfer> = createEntityAdapter<StockTransfer>({
  selectId: (transfer) => transfer.id,
  sortComparer: (a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime(),
});

export const initialStockTransferState: StockTransferState = stockTransferAdapter.getInitialState({
  selectedTransferId: null,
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

export const stockTransferReducer = createReducer(
  initialStockTransferState,

  on(StockTransferActions.loadStockTransfers, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(StockTransferActions.loadStockTransfersSuccess, (state, { transfers, total }) =>
    stockTransferAdapter.setAll(transfers, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(StockTransferActions.loadStockTransfersFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(StockTransferActions.loadStockTransfer, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(StockTransferActions.loadStockTransferSuccess, (state, { transfer }) =>
    stockTransferAdapter.upsertOne(transfer, {
      ...state,
      selectedTransferId: transfer.id,
      isLoading: false,
    })
  ),

  on(StockTransferActions.loadStockTransferFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(StockTransferActions.createStockTransfer, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(StockTransferActions.createStockTransferSuccess, (state, { transfer }) =>
    stockTransferAdapter.addOne(transfer, {
      ...state,
      selectedTransferId: transfer.id,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(StockTransferActions.createStockTransferFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(StockTransferActions.updateStockTransfer, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(StockTransferActions.updateStockTransferSuccess, (state, { transfer }) =>
    stockTransferAdapter.updateOne(
      { id: transfer.id, changes: transfer },
      { ...state, isLoading: false }
    )
  ),

  on(StockTransferActions.updateStockTransferFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(StockTransferActions.deleteStockTransfer, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(StockTransferActions.deleteStockTransferSuccess, (state, { id }) =>
    stockTransferAdapter.removeOne(id, {
      ...state,
      selectedTransferId: state.selectedTransferId === id ? null : state.selectedTransferId,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(StockTransferActions.deleteStockTransferFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  on(StockTransferActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(StockTransferActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  on(StockTransferActions.searchStockTransfersSuccess, (state, { transfers }) => ({
    ...state,
    searchResults: transfers,
  })),

  on(StockTransferActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(StockTransferActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  on(StockTransferActions.selectStockTransfer, (state, { id }) => ({
    ...state,
    selectedTransferId: id,
  })),

  on(StockTransferActions.clearSelection, (state) => ({
    ...state,
    selectedTransferId: null,
  })),

  on(StockTransferActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
