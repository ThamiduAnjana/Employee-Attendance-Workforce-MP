import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { StockTransferActions } from './stock-transfer.actions';
import { selectStockTransferFilters, selectStockTransferPagination } from './stock-transfer.selectors';
import { StockTransfer } from './stock-transfer.model';

@Injectable()
export class StockTransferEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);

  loadStockTransfers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockTransferActions.loadStockTransfers),
      withLatestFrom(
        this.store.select(selectStockTransferPagination),
        this.store.select(selectStockTransferFilters)
      ),
      exhaustMap(([action, pagination, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? pagination.pageSize,
        };

        return this.api
          .getWithParams<StockTransfer[]>(API_ENDPOINTS.STOCK_TRANSFER?.LIST || '/stock-transfers', params)
          .pipe(
            map((transfers) =>
              StockTransferActions.loadStockTransfersSuccess({
                transfers,
                total: transfers.length,
              })
            ),
            catchError((error) =>
              of(StockTransferActions.loadStockTransfersFailure({ error: error.message }))
            )
          );
      })
    )
  );

  loadStockTransfer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockTransferActions.loadStockTransfer),
      exhaustMap(({ id }) =>
        this.api.get<StockTransfer>(API_ENDPOINTS.STOCK_TRANSFER?.DETAIL(id) || `/stock-transfers/${id}`).pipe(
          map((transfer) => StockTransferActions.loadStockTransferSuccess({
            transfer
          })),
          catchError((error) =>
            of(StockTransferActions.loadStockTransferFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createStockTransfer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockTransferActions.createStockTransfer),
      exhaustMap(({ transfer }) =>
        this.api.post<StockTransfer>(API_ENDPOINTS.STOCK_TRANSFER?.CREATE || '/stock-transfers', transfer).pipe(
          map((createdTransfer) => StockTransferActions.createStockTransferSuccess({
            transfer: createdTransfer
          })),
          catchError((error) =>
            of(StockTransferActions.createStockTransferFailure({ error: error.message }))
          )
        )
      )
    )
  );

  createStockTransferSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(StockTransferActions.createStockTransferSuccess),
        tap(({ transfer }) => {
          this.toastr.showSuccess(`Stock Transfer "${transfer.refNumber}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  updateStockTransfer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockTransferActions.updateStockTransfer),
      exhaustMap(({ id, changes }) =>
        this.api.put<StockTransfer>(API_ENDPOINTS.STOCK_TRANSFER?.UPDATE(id) || `/stock-transfers/${id}`, changes).pipe(
          map((transfer) => StockTransferActions.updateStockTransferSuccess({
            transfer
          })),
          catchError((error) =>
            of(StockTransferActions.updateStockTransferFailure({ error: error.message }))
          )
        )
      )
    )
  );

  updateStockTransferSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(StockTransferActions.updateStockTransferSuccess),
        tap(({ transfer }) => {
          this.toastr.showSuccess(`Stock Transfer "${transfer.refNumber}" updated successfully.`);
        })
      ),
    { dispatch: false }
  );

  deleteStockTransfer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockTransferActions.deleteStockTransfer),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.STOCK_TRANSFER?.DELETE(id) || `/stock-transfers/${id}`).pipe(
          map(() => StockTransferActions.deleteStockTransferSuccess({ id })),
          catchError((error) =>
            of(StockTransferActions.deleteStockTransferFailure({ error: error.message }))
          )
        )
      )
    )
  );

  deleteStockTransferSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(StockTransferActions.deleteStockTransferSuccess),
        tap(() => {
          this.toastr.showSuccess('Stock Transfer deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  searchStockTransfers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StockTransferActions.searchStockTransfers),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<StockTransfer[]>(API_ENDPOINTS.STOCK_TRANSFER?.LIST || '/stock-transfers', {
            search: query,
            take: 10,
          })
          .pipe(
            map((transfers) =>
              StockTransferActions.searchStockTransfersSuccess({
                transfers
              })
            ),
            catchError(() => of(StockTransferActions.searchStockTransfersSuccess({ transfers: [] })))
          )
      )
    )
  );

  reloadOnChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        StockTransferActions.setFilters,
        StockTransferActions.clearFilters,
        StockTransferActions.setPage,
        StockTransferActions.setPageSize
      ),
      map(() => StockTransferActions.loadStockTransfers({}))
    )
  );

  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          StockTransferActions.loadStockTransfersFailure,
          StockTransferActions.loadStockTransferFailure,
          StockTransferActions.createStockTransferFailure,
          StockTransferActions.updateStockTransferFailure,
          StockTransferActions.deleteStockTransferFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
