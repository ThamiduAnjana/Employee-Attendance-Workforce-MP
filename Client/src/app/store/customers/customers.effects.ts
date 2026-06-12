import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { CustomerMapperService } from '../../core/service/customers/customer-mapper.service';
import { CustomersActions } from './customers.actions';
import { Customer, CustomerTransaction } from './customers.model';
import { LocalCustomer } from './local-customer.model';
import { selectCustomerFilters, selectCustomersPagination } from './customers.selectors';

@Injectable()
export class CustomersEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);
  private mapper = inject(CustomerMapperService);

  /**
   * Load Customers
   * LocalAgent returns array directly with search and take params
   */
  loadCustomers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomersActions.loadCustomers),
      withLatestFrom(
        this.store.select(selectCustomersPagination),
        this.store.select(selectCustomerFilters)
      ),
      exhaustMap(([action, pagination, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? pagination.pageSize,
        };

        return this.api
          .getWithParams<LocalCustomer[]>(
            API_ENDPOINTS.CUSTOMERS.LIST,
            params
          )
          .pipe(
            map((localCustomers) =>
              CustomersActions.loadCustomersSuccess({
                customers: this.mapper.toCustomers(localCustomers),
                total: localCustomers.length,
              })
            ),
            catchError((error) =>
              of(CustomersActions.loadCustomersFailure({ error: error.message }))
            )
          );
      })
    )
  );

  /**
   * Load Single Customer
   * LocalAgent uses numeric serverId
   */
  loadCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomersActions.loadCustomer),
      exhaustMap(({ id }) =>
        this.api.get<LocalCustomer>(API_ENDPOINTS.CUSTOMERS.DETAIL(id)).pipe(
          map((localCustomer) => CustomersActions.loadCustomerSuccess({
            customer: this.mapper.toCustomer(localCustomer)
          })),
          catchError((error) =>
            of(CustomersActions.loadCustomerFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Create Customer
   * Maps to LocalAgent CreateCustomerRequest format
   */
  createCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomersActions.createCustomer),
      exhaustMap(({ customer }) => {
        const request = this.mapper.toCreateRequest(customer);
        return this.api.post<LocalCustomer>(API_ENDPOINTS.CUSTOMERS.CREATE, request).pipe(
          map((localCustomer) => CustomersActions.createCustomerSuccess({
            customer: this.mapper.toCustomer(localCustomer)
          })),
          catchError((error) =>
            of(CustomersActions.createCustomerFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Create Customer Success
   */
  createCustomerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomersActions.createCustomerSuccess),
        tap(({ customer }) => {
          this.toastr.showSuccess(
            `Customer "${customer.firstName} ${customer.lastName}" created successfully.`
          );
        })
      ),
    { dispatch: false }
  );

  /**
   * Update Customer
   * Maps to LocalAgent UpdateCustomerRequest format
   */
  updateCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomersActions.updateCustomer),
      exhaustMap(({ id, changes }) => {
        const request = this.mapper.toUpdateRequest(changes);
        return this.api.put<LocalCustomer>(API_ENDPOINTS.CUSTOMERS.UPDATE(id), request).pipe(
          map((localCustomer) => CustomersActions.updateCustomerSuccess({
            customer: this.mapper.toCustomer(localCustomer)
          })),
          catchError((error) =>
            of(CustomersActions.updateCustomerFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Update Customer Success
   */
  updateCustomerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomersActions.updateCustomerSuccess),
        tap(({ customer }) => {
          this.toastr.showSuccess(
            `Customer "${customer.firstName} ${customer.lastName}" updated successfully.`
          );
        })
      ),
    { dispatch: false }
  );

  /**
   * Delete Customer
   */
  deleteCustomer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomersActions.deleteCustomer),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.CUSTOMERS.DELETE(id)).pipe(
          map(() => CustomersActions.deleteCustomerSuccess({ id })),
          catchError((error) =>
            of(CustomersActions.deleteCustomerFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Delete Customer Success
   */
  deleteCustomerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomersActions.deleteCustomerSuccess),
        tap(() => {
          this.toastr.showSuccess('Customer deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Search Customers (with debounce)
   * LocalAgent returns array directly
   */
  searchCustomers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomersActions.searchCustomers),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<LocalCustomer[]>(API_ENDPOINTS.CUSTOMERS.LIST, {
            search: query,
            take: 10,
          })
          .pipe(
            map((localCustomers) =>
              CustomersActions.searchCustomersSuccess({
                customers: this.mapper.toCustomers(localCustomers)
              })
            ),
            catchError(() => of(CustomersActions.searchCustomersSuccess({ customers: [] })))
          )
      )
    )
  );

  /**
   * Reload on Filter/Page Change
   */
  reloadOnChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CustomersActions.setFilters,
        CustomersActions.clearFilters,
        CustomersActions.setPage,
        CustomersActions.setPageSize
      ),
      map(() => CustomersActions.loadCustomers({}))
    )
  );

  /**
   * Load Customer Transactions
   */
  loadCustomerTransactions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomersActions.loadCustomerTransactions),
      exhaustMap(({ customerId }) =>
        this.api
          .get<{ data: CustomerTransaction[] }>(
            `${API_ENDPOINTS.CUSTOMERS.DETAIL(customerId)}/transactions`
          )
          .pipe(
            map((response) =>
              CustomersActions.loadCustomerTransactionsSuccess({
                transactions: response.data,
              })
            ),
            catchError((error) =>
              of(
                CustomersActions.loadCustomerTransactionsFailure({
                  error: error.message,
                })
              )
            )
          )
      )
    )
  );

  /**
   * Add Customer Payment
   */
  addCustomerPayment$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomersActions.addCustomerPayment),
      exhaustMap(({ customerId, amount, reference }) =>
        this.api
          .post<Customer>(`${API_ENDPOINTS.CUSTOMERS.DETAIL(customerId)}/payments`, {
            amount,
            reference,
          })
          .pipe(
            map((customer) => CustomersActions.addCustomerPaymentSuccess({ customer })),
            catchError((error) =>
              of(CustomersActions.addCustomerPaymentFailure({ error: error.message }))
            )
          )
      )
    )
  );

  /**
   * Add Payment Success
   */
  addCustomerPaymentSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CustomersActions.addCustomerPaymentSuccess),
        tap(() => {
          this.toastr.showSuccess('Payment recorded successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Load Customers Due Report
   */
  loadCustomersDueReport$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CustomersActions.loadCustomersDueReport),
      exhaustMap(() =>
        this.api.get<{ data: Customer[] }>(API_ENDPOINTS.CUSTOMERS.DUE_REPORT).pipe(
          map((response) =>
            CustomersActions.loadCustomersDueReportSuccess({ customers: response.data })
          ),
          catchError(() => of({ type: 'NO_OP' }))
        )
      )
    )
  );

  /**
   * Show Error Toast
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          CustomersActions.loadCustomersFailure,
          CustomersActions.loadCustomerFailure,
          CustomersActions.createCustomerFailure,
          CustomersActions.updateCustomerFailure,
          CustomersActions.deleteCustomerFailure,
          CustomersActions.addCustomerPaymentFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
