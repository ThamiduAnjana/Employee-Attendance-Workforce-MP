import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Customer, CustomerFilters, CustomerTransaction } from './customers.model';

/**
 * Customers Actions
 */
export const CustomersActions = createActionGroup({
  source: 'Customers',
  events: {
    // Load Customers
    'Load Customers': props<{ page?: number; limit?: number }>(),
    'Load Customers Success': props<{ customers: Customer[]; total: number }>(),
    'Load Customers Failure': props<{ error: string }>(),

    // Load Single Customer
    'Load Customer': props<{ id: string }>(),
    'Load Customer Success': props<{ customer: Customer }>(),
    'Load Customer Failure': props<{ error: string }>(),

    // Create Customer
    'Create Customer': props<{ customer: Partial<Customer> }>(),
    'Create Customer Success': props<{ customer: Customer }>(),
    'Create Customer Failure': props<{ error: string }>(),

    // Update Customer
    'Update Customer': props<{ id: string; changes: Partial<Customer> }>(),
    'Update Customer Success': props<{ customer: Customer }>(),
    'Update Customer Failure': props<{ error: string }>(),

    // Delete Customer
    'Delete Customer': props<{ id: string }>(),
    'Delete Customer Success': props<{ id: string }>(),
    'Delete Customer Failure': props<{ error: string }>(),

    // Search & Filter
    'Set Filters': props<{ filters: CustomerFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Customers': props<{ query: string }>(),
    'Search Customers Success': props<{ customers: Customer[] }>(),

    // Pagination
    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    // Selection
    'Select Customer': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    // Transactions
    'Load Customer Transactions': props<{ customerId: string }>(),
    'Load Customer Transactions Success': props<{ transactions: CustomerTransaction[] }>(),
    'Load Customer Transactions Failure': props<{ error: string }>(),

    // Add Payment
    'Add Customer Payment': props<{ customerId: string; amount: number; reference?: string }>(),
    'Add Customer Payment Success': props<{ customer: Customer }>(),
    'Add Customer Payment Failure': props<{ error: string }>(),

    // Due Report
    'Load Customers Due Report': emptyProps(),
    'Load Customers Due Report Success': props<{ customers: Customer[] }>(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
