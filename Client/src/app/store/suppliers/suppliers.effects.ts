import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { SupplierMapperService } from '../../core/service/suppliers/supplier-mapper.service';
import { SuppliersActions } from './suppliers.actions';
import { LocalSupplier } from './local-supplier.model';
import { selectSupplierFilters, selectSuppliersPagination } from './suppliers.selectors';

@Injectable()
export class SuppliersEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);
  private mapper = inject(SupplierMapperService);

  /**
   * Load Suppliers
   * LocalAgent returns array directly with search and take params
   */
  loadSuppliers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SuppliersActions.loadSuppliers),
      withLatestFrom(
        this.store.select(selectSuppliersPagination),
        this.store.select(selectSupplierFilters)
      ),
      exhaustMap(([action, pagination, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? pagination.pageSize,
        };

        return this.api
          .getWithParams<LocalSupplier[]>(
            API_ENDPOINTS.SUPPLIERS.LIST,
            params
          )
          .pipe(
            map((localSuppliers) =>
              SuppliersActions.loadSuppliersSuccess({
                suppliers: this.mapper.toSuppliers(localSuppliers),
                total: localSuppliers.length,
              })
            ),
            catchError((error) =>
              of(SuppliersActions.loadSuppliersFailure({ error: error.message }))
            )
          );
      })
    )
  );

  /**
   * Load Single Supplier
   * LocalAgent uses numeric serverId
   */
  loadSupplier$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SuppliersActions.loadSupplier),
      exhaustMap(({ id }) =>
        this.api.get<LocalSupplier>(API_ENDPOINTS.SUPPLIERS.DETAIL(id)).pipe(
          map((localSupplier) => SuppliersActions.loadSupplierSuccess({
            supplier: this.mapper.toSupplier(localSupplier)
          })),
          catchError((error) =>
            of(SuppliersActions.loadSupplierFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Create Supplier
   * Maps to LocalAgent CreateSupplierRequest format
   */
  createSupplier$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SuppliersActions.createSupplier),
      exhaustMap(({ supplier }) => {
        const request = this.mapper.toCreateRequest(supplier);
        return this.api.post<LocalSupplier>(API_ENDPOINTS.SUPPLIERS.CREATE, request).pipe(
          map((localSupplier) => SuppliersActions.createSupplierSuccess({
            supplier: this.mapper.toSupplier(localSupplier)
          })),
          catchError((error) =>
            of(SuppliersActions.createSupplierFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Create Supplier Success
   */
  createSupplierSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SuppliersActions.createSupplierSuccess),
        tap(({ supplier }) => {
          this.toastr.showSuccess(`Supplier "${supplier.name}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Update Supplier
   * Maps to LocalAgent UpdateSupplierRequest format
   */
  updateSupplier$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SuppliersActions.updateSupplier),
      exhaustMap(({ id, changes }) => {
        const request = this.mapper.toUpdateRequest(changes);
        return this.api.put<LocalSupplier>(API_ENDPOINTS.SUPPLIERS.UPDATE(id), request).pipe(
          map((localSupplier) => SuppliersActions.updateSupplierSuccess({
            supplier: this.mapper.toSupplier(localSupplier)
          })),
          catchError((error) =>
            of(SuppliersActions.updateSupplierFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Update Supplier Success
   */
  updateSupplierSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SuppliersActions.updateSupplierSuccess),
        tap(({ supplier }) => {
          this.toastr.showSuccess(`Supplier "${supplier.name}" updated successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Delete Supplier
   */
  deleteSupplier$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SuppliersActions.deleteSupplier),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.SUPPLIERS.DELETE(id)).pipe(
          map(() => SuppliersActions.deleteSupplierSuccess({ id })),
          catchError((error) =>
            of(SuppliersActions.deleteSupplierFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Delete Supplier Success
   */
  deleteSupplierSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SuppliersActions.deleteSupplierSuccess),
        tap(() => {
          this.toastr.showSuccess('Supplier deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Search Suppliers (with debounce)
   * LocalAgent returns array directly
   */
  searchSuppliers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SuppliersActions.searchSuppliers),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<LocalSupplier[]>(API_ENDPOINTS.SUPPLIERS.LIST, {
            search: query,
            take: 10,
          })
          .pipe(
            map((localSuppliers) =>
              SuppliersActions.searchSuppliersSuccess({
                suppliers: this.mapper.toSuppliers(localSuppliers)
              })
            ),
            catchError(() => of(SuppliersActions.searchSuppliersSuccess({ suppliers: [] })))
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
        SuppliersActions.setFilters,
        SuppliersActions.clearFilters,
        SuppliersActions.setPage,
        SuppliersActions.setPageSize
      ),
      map(() => SuppliersActions.loadSuppliers({}))
    )
  );

  /**
   * Show Error Toast
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          SuppliersActions.loadSuppliersFailure,
          SuppliersActions.loadSupplierFailure,
          SuppliersActions.createSupplierFailure,
          SuppliersActions.updateSupplierFailure,
          SuppliersActions.deleteSupplierFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
