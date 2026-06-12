import { createFeatureSelector, createSelector } from '@ngrx/store';
import { StockRequestState, stockRequestAdapter } from './stock-request.reducer';

export const selectStockRequestState = createFeatureSelector<StockRequestState>('stockRequest');

const { selectIds, selectEntities, selectAll, selectTotal } =
  stockRequestAdapter.getSelectors();

export const selectStockRequestIds = createSelector(selectStockRequestState, selectIds);
export const selectStockRequestEntities = createSelector(selectStockRequestState, selectEntities);
export const selectAllStockRequests = createSelector(selectStockRequestState, selectAll);
export const selectStockRequestsTotal = createSelector(selectStockRequestState, selectTotal);

export const selectStockRequestsLoading = createSelector(
  selectStockRequestState,
  (state) => state.isLoading
);

export const selectStockRequestsError = createSelector(
  selectStockRequestState,
  (state) => state.error
);

export const selectSelectedStockRequestId = createSelector(
  selectStockRequestState,
  (state) => state.selectedRequestId
);

export const selectSelectedStockRequest = createSelector(
  selectStockRequestEntities,
  selectSelectedStockRequestId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectStockRequestById = (id: string) =>
  createSelector(selectStockRequestEntities, (entities) => entities[id]);

export const selectStockRequestSearchResults = createSelector(
  selectStockRequestState,
  (state) => state.searchResults
);

export const selectStockRequestFilters = createSelector(
  selectStockRequestState,
  (state) => state.filters
);

export const selectFilteredStockRequests = createSelector(
  selectAllStockRequests,
  selectStockRequestFilters,
  (requests, filters) => {
    let filtered = [...requests];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.refNumber.toLowerCase().includes(search) ||
          r.requestFromBranch.toLowerCase().includes(search) ||
          r.requestToBranch.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((r) => r.status === filters.status);
    }

    if (filters.requestType) {
      filtered = filtered.filter((r) => r.requestType === filters.requestType);
    }

    if (filters.fromBranch) {
      filtered = filtered.filter((r) => r.requestFromBranch === filters.fromBranch);
    }

    if (filters.toBranch) {
      filtered = filtered.filter((r) => r.requestToBranch === filters.toBranch);
    }

    return filtered;
  }
);

export const selectStockRequestPagination = createSelector(
  selectStockRequestState,
  (state) => state.pagination
);

export const selectStockRequestsCurrentPage = createSelector(
  selectStockRequestPagination,
  (pagination) => pagination.page
);

export const selectStockRequestsPageSize = createSelector(
  selectStockRequestPagination,
  (pagination) => pagination.pageSize
);

export const selectStockRequestsTotalCount = createSelector(
  selectStockRequestPagination,
  (pagination) => pagination.total
);

export const selectStockRequestsTotalPages = createSelector(
  selectStockRequestPagination,
  (pagination) => pagination.totalPages
);
