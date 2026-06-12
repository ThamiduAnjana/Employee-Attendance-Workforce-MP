import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Customer, CustomerFilters, CustomerTransaction } from './customers.model';
import { CustomersActions } from './customers.actions';

/**
 * Customers State Interface
 */
export interface CustomersState extends EntityState<Customer> {
  selectedCustomerId: string | null;
  filters: CustomerFilters;
  searchResults: Customer[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  transactions: CustomerTransaction[];
  customersWithDue: Customer[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Entity Adapter
 */
export const customersAdapter: EntityAdapter<Customer> = createEntityAdapter<Customer>({
  selectId: (customer) => customer.id,
  sortComparer: (a, b) => {
    const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
    const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
    return nameA.localeCompare(nameB);
  },
});

/**
 * Initial State
 */
export const initialCustomersState: CustomersState = customersAdapter.getInitialState({
  selectedCustomerId: null,
  filters: {},
  searchResults: [],
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  },
  transactions: [],
  customersWithDue: [],
  isLoading: false,
  error: null,
});

/**
 * Customers Reducer
 */
export const customersReducer = createReducer(
  initialCustomersState,

  // Load Customers
  on(CustomersActions.loadCustomers, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(CustomersActions.loadCustomersSuccess, (state, { customers, total }) =>
    customersAdapter.setAll(customers, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(CustomersActions.loadCustomersFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single Customer
  on(CustomersActions.loadCustomer, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(CustomersActions.loadCustomerSuccess, (state, { customer }) =>
    customersAdapter.upsertOne(customer, {
      ...state,
      selectedCustomerId: customer.id,
      isLoading: false,
    })
  ),

  on(CustomersActions.loadCustomerFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Create Customer
  on(CustomersActions.createCustomer, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(CustomersActions.createCustomerSuccess, (state, { customer }) =>
    customersAdapter.addOne(customer, {
      ...state,
      selectedCustomerId: customer.id,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(CustomersActions.createCustomerFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Update Customer
  on(CustomersActions.updateCustomer, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(CustomersActions.updateCustomerSuccess, (state, { customer }) =>
    customersAdapter.updateOne(
      { id: customer.id, changes: customer },
      { ...state, isLoading: false }
    )
  ),

  on(CustomersActions.updateCustomerFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Delete Customer
  on(CustomersActions.deleteCustomer, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(CustomersActions.deleteCustomerSuccess, (state, { id }) =>
    customersAdapter.removeOne(id, {
      ...state,
      selectedCustomerId:
        state.selectedCustomerId === id ? null : state.selectedCustomerId,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(CustomersActions.deleteCustomerFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Filters
  on(CustomersActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(CustomersActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  // Search
  on(CustomersActions.searchCustomersSuccess, (state, { customers }) => ({
    ...state,
    searchResults: customers,
  })),

  // Pagination
  on(CustomersActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(CustomersActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  // Selection
  on(CustomersActions.selectCustomer, (state, { id }) => ({
    ...state,
    selectedCustomerId: id,
  })),

  on(CustomersActions.clearSelection, (state) => ({
    ...state,
    selectedCustomerId: null,
  })),

  // Transactions
  on(CustomersActions.loadCustomerTransactionsSuccess, (state, { transactions }) => ({
    ...state,
    transactions,
  })),

  // Add Payment
  on(CustomersActions.addCustomerPaymentSuccess, (state, { customer }) =>
    customersAdapter.updateOne(
      { id: customer.id, changes: customer },
      state
    )
  ),

  // Due Report
  on(CustomersActions.loadCustomersDueReportSuccess, (state, { customers }) => ({
    ...state,
    customersWithDue: customers,
  })),

  // Clear Error
  on(CustomersActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
