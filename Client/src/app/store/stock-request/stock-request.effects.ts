import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { StockRequestActions } from './stock-request.actions';
import { selectStockRequestFilters, selectStockRequestPagination } from './stock-request.selectors';
import { StockRequest } from './stock-request.model';

@Injectable()
export class StockRequestEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);

  loadStockRequests$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockRequestActions.loadStockRequests),
      withLatestFrom(
        this.store.select(selectStockRequestPagination),
        this.store.select(selectStockRequestFilters)
      ),
      exhaustMap(([action, pagination, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? pagination.pageSize,
        };

        return this.api
          .getWithParams<StockRequest[]>('/stock-requests', params)
          .pipe(
            map((requests) =>
              StockRequestActions.loadStockRequestsSuccess({
                requests,
                total: requests.length,
              })
            ),
            catchError((error) =>
              of(StockRequestActions.loadStockRequestsFailure({ error: error.message }))
            )
          );
      })
    )
  );

  createStockRequest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockRequestActions.createStockRequest),
      exhaustMap(({ request }) =>
        this.api.post<StockRequest>('/stock-requests', request).pipe(
          map((createdRequest) => StockRequestActions.createStockRequestSuccess({
            request: createdRequest
          })),
          catchError((error) =>
            of(StockRequestActions.createStockRequestFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createStockRequestSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(StockRequestActions.createStockRequestSuccess),
        tap(({ request }) => {
          this.toastr.showSuccess(`Stock Request "${request.refNumber}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  updateStockRequest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockRequestActions.updateStockRequest),
      exhaustMap(({ id, changes }) =>
        this.api.put<StockRequest>(`/stock-requests/${id}`, changes).pipe(
          map((request) => StockRequestActions.updateStockRequestSuccess({
            request
          })),
          catchError((error) =>
            of(StockRequestActions.updateStockRequestFailure({ error: error.message }))
          )
        )
      )
    )
  );

  approveStockRequest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockRequestActions.approveStockRequest),
      exhaustMap(({ id, approvedQtys }) =>
        this.api.put<StockRequest>(`/stock-requests/${id}/approve`, { approvedQtys }).pipe(
          map((request) => StockRequestActions.approveStockRequestSuccess({
            request
          })),
          catchError((error) =>
            of(StockRequestActions.approveStockRequestFailure({ error: error.message }))
          )
        )
      )
    )
  );

  approveStockRequestSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(StockRequestActions.approveStockRequestSuccess),
        tap(({ request }) => {
          this.toastr.showSuccess(`Stock Request "${request.refNumber}" approved successfully.`);
        })
      ),
    { dispatch: false }
  );

  rejectStockRequest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockRequestActions.rejectStockRequest),
      exhaustMap(({ id, reason }) =>
        this.api.put<StockRequest>(`/stock-requests/${id}/reject`, { reason }).pipe(
          map((request) => StockRequestActions.rejectStockRequestSuccess({
            request
          })),
          catchError((error) =>
            of(StockRequestActions.rejectStockRequestFailure({ error: error.message }))
          )
        )
      )
    )
  );

  rejectStockRequestSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(StockRequestActions.rejectStockRequestSuccess),
        tap(({ request }) => {
          this.toastr.showSuccess(`Stock Request "${request.refNumber}" rejected.`);
        })
      ),
    { dispatch: false }
  );

  deleteStockRequest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockRequestActions.deleteStockRequest),
      exhaustMap(({ id }) =>
        this.api.delete(`/stock-requests/${id}`).pipe(
          map(() => StockRequestActions.deleteStockRequestSuccess({ id })),
          catchError((error) =>
            of(StockRequestActions.deleteStockRequestFailure({ error: error.message }))
          )
        )
      )
    )
  );

  deleteStockRequestSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(StockRequestActions.deleteStockRequestSuccess),
        tap(() => {
          this.toastr.showSuccess('Stock Request deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  searchStockRequests$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockRequestActions.searchStockRequests),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<StockRequest[]>('/stock-requests', {
            search: query,
            take: 10,
          })
          .pipe(
            map((requests) =>
              StockRequestActions.searchStockRequestsSuccess({
                requests
              })
            ),
            catchError(() => of(StockRequestActions.searchStockRequestsSuccess({ requests: [] })))
          )
      )
    )
  );

  reloadOnChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        StockRequestActions.setFilters,
        StockRequestActions.clearFilters,
        StockRequestActions.setPage,
        StockRequestActions.setPageSize
      ),
      map(() => StockRequestActions.loadStockRequests({}))
    )
  );

  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          StockRequestActions.loadStockRequestsFailure,
          StockRequestActions.createStockRequestFailure,
          StockRequestActions.updateStockRequestFailure,
          StockRequestActions.approveStockRequestFailure,
          StockRequestActions.rejectStockRequestFailure,
          StockRequestActions.deleteStockRequestFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
