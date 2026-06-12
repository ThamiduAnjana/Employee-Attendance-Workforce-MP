import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { WarrantyActions } from './warranty.actions';
import { selectWarrantyFilters, selectWarrantyPagination } from './warranty.selectors';
import { Warranty } from './warranty.model';

@Injectable()
export class WarrantyEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);

  /**
   * Load Warranties
   */
  loadWarranties$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarrantyActions.loadWarranties),
      withLatestFrom(
        this.store.select(selectWarrantyPagination),
        this.store.select(selectWarrantyFilters)
      ),
      exhaustMap(([action, pagination, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? pagination.pageSize,
        };

        return this.api
          .getWithParams<Warranty[]>(API_ENDPOINTS.WARRANTY.LIST, params)
          .pipe(
            map((warranties) =>
              WarrantyActions.loadWarrantiesSuccess({
                warranties,
                total: warranties.length,
              })
            ),
            catchError((error) =>
              of(WarrantyActions.loadWarrantiesFailure({ error: error.message }))
            )
          );
      })
    )
  );

  /**
   * Load Single Warranty
   */
  loadWarranty$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarrantyActions.loadWarranty),
      exhaustMap(({ id }) =>
        this.api.get<Warranty>(API_ENDPOINTS.WARRANTY.DETAIL(id)).pipe(
          map((warranty) => WarrantyActions.loadWarrantySuccess({
            warranty
          })),
          catchError((error) =>
            of(WarrantyActions.loadWarrantyFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Create Warranty
   */
  createWarranty$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarrantyActions.createWarranty),
      exhaustMap(({ warranty }) =>
        this.api.post<Warranty>(API_ENDPOINTS.WARRANTY.CREATE, warranty).pipe(
          map((createdWarranty) => WarrantyActions.createWarrantySuccess({
            warranty: createdWarranty
          })),
          catchError((error) =>
            of(WarrantyActions.createWarrantyFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Create Warranty Success
   */
  createWarrantySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WarrantyActions.createWarrantySuccess),
        tap(({ warranty }) => {
          this.toastr.showSuccess(`Warranty "${warranty.name}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Update Warranty
   */
  updateWarranty$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarrantyActions.updateWarranty),
      exhaustMap(({ id, changes }) =>
        this.api.put<Warranty>(API_ENDPOINTS.WARRANTY.UPDATE(id), changes).pipe(
          map((warranty) => WarrantyActions.updateWarrantySuccess({
            warranty
          })),
          catchError((error) =>
            of(WarrantyActions.updateWarrantyFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Update Warranty Success
   */
  updateWarrantySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WarrantyActions.updateWarrantySuccess),
        tap(({ warranty }) => {
          this.toastr.showSuccess(`Warranty "${warranty.name}" updated successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Delete Warranty
   */
  deleteWarranty$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarrantyActions.deleteWarranty),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.WARRANTY.DELETE(id)).pipe(
          map(() => WarrantyActions.deleteWarrantySuccess({ id })),
          catchError((error) =>
            of(WarrantyActions.deleteWarrantyFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Delete Warranty Success
   */
  deleteWarrantySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WarrantyActions.deleteWarrantySuccess),
        tap(() => {
          this.toastr.showSuccess('Warranty deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Search Warranties (with debounce)
   */
  searchWarranties$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarrantyActions.searchWarranties),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<Warranty[]>(API_ENDPOINTS.WARRANTY.LIST, {
            search: query,
            take: 10,
          })
          .pipe(
            map((warranties) =>
              WarrantyActions.searchWarrantiesSuccess({
                warranties
              })
            ),
            catchError(() => of(WarrantyActions.searchWarrantiesSuccess({ warranties: [] })))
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
        WarrantyActions.setFilters,
        WarrantyActions.clearFilters,
        WarrantyActions.setPage,
        WarrantyActions.setPageSize
      ),
      map(() => WarrantyActions.loadWarranties({}))
    )
  );

  /**
   * Show Error Toast
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          WarrantyActions.loadWarrantiesFailure,
          WarrantyActions.loadWarrantyFailure,
          WarrantyActions.createWarrantyFailure,
          WarrantyActions.updateWarrantyFailure,
          WarrantyActions.deleteWarrantyFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
