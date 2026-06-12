import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CustomersState, customersAdapter } from './customers.reducer';

/**
 * Feature Selector
 */
export const selectCustomersState = createFeatureSelector<CustomersState>('customers');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } =
  customersAdapter.getSelectors();

export const selectCustomerIds = createSelector(selectCustomersState, selectIds);
export const selectCustomerEntities = createSelector(selectCustomersState, selectEntities);
export const selectAllCustomers = createSelector(selectCustomersState, selectAll);
export const selectCustomersTotal = createSelector(selectCustomersState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectCustomersLoading = createSelector(
  selectCustomersState,
  (state) => state.isLoading
);

export const selectCustomersError = createSelector(
  selectCustomersState,
  (state) => state.error
);

/**
 * Single Customer Selectors
 */
export const selectSelectedCustomerId = createSelector(
  selectCustomersState,
  (state) => state.selectedCustomerId
);

export const selectSelectedCustomer = createSelector(
  selectCustomerEntities,
  selectSelectedCustomerId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectCustomerById = (id: string) =>
  createSelector(selectCustomerEntities, (entities) => entities[id]);

/**
 * Search Results Selector
 */
export const selectCustomerSearchResults = createSelector(
  selectCustomersState,
  (state) => state.searchResults
);

/**
 * Filter Selectors
 */
export const selectCustomerFilters = createSelector(
  selectCustomersState,
  (state) => state.filters
);

export const selectFilteredCustomers = createSelector(
  selectAllCustomers,
  selectCustomerFilters,
  (customers, filters) => {
    let filtered = [...customers];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.firstName.toLowerCase().includes(search) ||
          c.lastName.toLowerCase().includes(search) ||
          c.email?.toLowerCase().includes(search) ||
          c.phone?.includes(search) ||
          c.code?.toLowerCase().includes(search)
      );
    }

    if (filters.status) {
      filtered = filtered.filter((c) => c.status === filters.status);
    }

    if (filters.customerGroup) {
      filtered = filtered.filter((c) => c.customerGroup === filters.customerGroup);
    }

    if (filters.hasBalance) {
      filtered = filtered.filter((c) => (c.totalDue || 0) > 0);
    }

    if (filters.city) {
      filtered = filtered.filter((c) => c.city === filters.city);
    }

    if (filters.country) {
      filtered = filtered.filter((c) => c.country === filters.country);
    }

    return filtered;
  }
);

/**
 * Pagination Selectors
 */
export const selectCustomersPagination = createSelector(
  selectCustomersState,
  (state) => state.pagination
);

export const selectCustomersCurrentPage = createSelector(
  selectCustomersPagination,
  (pagination) => pagination.page
);

export const selectCustomersPageSize = createSelector(
  selectCustomersPagination,
  (pagination) => pagination.pageSize
);

export const selectCustomersTotalCount = createSelector(
  selectCustomersPagination,
  (pagination) => pagination.total
);

export const selectCustomersTotalPages = createSelector(
  selectCustomersPagination,
  (pagination) => pagination.totalPages
);

/**
 * Transaction Selectors
 */
export const selectCustomerTransactions = createSelector(
  selectCustomersState,
  (state) => state.transactions
);

/**
 * Due Report Selector
 */
export const selectCustomersWithDue = createSelector(
  selectCustomersState,
  (state) => state.customersWithDue
);

/**
 * Stats Selectors
 */
export const selectCustomersStats = createSelector(selectAllCustomers, (customers) => ({
  total: customers.length,
  active: customers.filter((c) => c.status === 'active').length,
  inactive: customers.filter((c) => c.status === 'inactive').length,
  totalDue: customers.reduce((sum, c) => sum + (c.totalDue || 0), 0),
  totalPurchases: customers.reduce((sum, c) => sum + (c.totalPurchases || 0), 0),
}));

/**
 * Customer Full Name Selector
 */
export const selectCustomerFullName = (id: string) =>
  createSelector(selectCustomerById(id), (customer) =>
    customer ? `${customer.firstName} ${customer.lastName}` : ''
  );
