import { createFeatureSelector, createSelector } from '@ngrx/store';
import { StockTransferState, stockTransferAdapter } from './stock-transfer.reducer';

export const selectStockTransferState = createFeatureSelector<StockTransferState>('stockTransfer');

const { selectIds, selectEntities, selectAll, selectTotal } =
  stockTransferAdapter.getSelectors();

export const selectStockTransferIds = createSelector(selectStockTransferState, selectIds);
export const selectStockTransferEntities = createSelector(selectStockTransferState, selectEntities);
export const selectAllStockTransfers = createSelector(selectStockTransferState, selectAll);
export const selectStockTransfersTotal = createSelector(selectStockTransferState, selectTotal);

export const selectStockTransfersLoading = createSelector(
  selectStockTransferState,
  (state) => state.isLoading
);

export const selectStockTransfersError = createSelector(
  selectStockTransferState,
  (state) => state.error
);

export const selectSelectedStockTransferId = createSelector(
  selectStockTransferState,
  (state) => state.selectedTransferId
);

export const selectSelectedStockTransfer = createSelector(
  selectStockTransferEntities,
  selectSelectedStockTransferId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectStockTransferById = (id: string) =>
  createSelector(selectStockTransferEntities, (entities) => entities[id]);

export const selectStockTransferSearchResults = createSelector(
  selectStockTransferState,
  (state) => state.searchResults
);

export const selectStockTransferFilters = createSelector(
  selectStockTransferState,
  (state) => state.filters
);

export const selectFilteredStockTransfers = createSelector(
  selectAllStockTransfers,
  selectStockTransferFilters,
  (transfers, filters) => {
    let filtered = [...transfers];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.refNumber.toLowerCase().includes(search) ||
          t.transferFromBranch.toLowerCase().includes(search) ||
          t.transferToBranch.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((t) => t.status === filters.status);
    }

    if (filters.fromBranch) {
      filtered = filtered.filter((t) => t.transferFromBranch === filters.fromBranch);
    }

    if (filters.toBranch) {
      filtered = filtered.filter((t) => t.transferToBranch === filters.toBranch);
    }

    return filtered;
  }
);

export const selectStockTransferPagination = createSelector(
  selectStockTransferState,
  (state) => state.pagination
);

export const selectStockTransfersCurrentPage = createSelector(
  selectStockTransferPagination,
  (pagination) => pagination.page
);

export const selectStockTransfersPageSize = createSelector(
  selectStockTransferPagination,
  (pagination) => pagination.pageSize
);

export const selectStockTransfersTotalCount = createSelector(
  selectStockTransferPagination,
  (pagination) => pagination.total
);

export const selectStockTransfersTotalPages = createSelector(
  selectStockTransferPagination,
  (pagination) => pagination.totalPages
);
