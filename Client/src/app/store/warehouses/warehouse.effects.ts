import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { WarehouseMapperService } from '../../core/service/warehouses/warehouse-mapper.service';
import { WarehouseActions } from './warehouse.actions';
import { LocalWarehouse } from './local-warehouse.model';
import { selectWarehouseFilters, selectWarehousesPagination } from './warehouse.selectors';

@Injectable()
export class WarehouseEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);
  private mapper = inject(WarehouseMapperService);

  /**
   * Load Warehouses
   * LocalAgent returns array directly with search and take params
   */
  loadWarehouses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarehouseActions.loadWarehouses),
      withLatestFrom(
        this.store.select(selectWarehousesPagination),
        this.store.select(selectWarehouseFilters)
      ),
      exhaustMap(([action, pagination, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? pagination.pageSize,
        };

        return this.api
          .getWithParams<LocalWarehouse[]>(
            API_ENDPOINTS.WAREHOUSE.LIST,
            params
          )
          .pipe(
            map((localWarehouses) =>
              WarehouseActions.loadWarehousesSuccess({
                warehouses: this.mapper.toWarehouses(localWarehouses),
                total: localWarehouses.length,
              })
            ),
            catchError((error) =>
              of(WarehouseActions.loadWarehousesFailure({ error: error.message }))
            )
          );
      })
    )
  );

  /**
   * Load Single Warehouse
   * LocalAgent uses numeric serverId
   */
  loadWarehouse$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarehouseActions.loadWarehouse),
      exhaustMap(({ id }) =>
        this.api.get<LocalWarehouse>(API_ENDPOINTS.WAREHOUSE.DETAIL(id)).pipe(
          map((localWarehouse) => WarehouseActions.loadWarehouseSuccess({
            warehouse: this.mapper.toWarehouse(localWarehouse)
          })),
          catchError((error) =>
            of(WarehouseActions.loadWarehouseFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Create Warehouse
   * Maps to LocalAgent CreateWarehouseRequest format
   */
  createWarehouse$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarehouseActions.createWarehouse),
      exhaustMap(({ warehouse }) => {
        const request = this.mapper.toCreateRequest(warehouse);
        return this.api.post<LocalWarehouse>(API_ENDPOINTS.WAREHOUSE.CREATE, request).pipe(
          map((localWarehouse) => WarehouseActions.createWarehouseSuccess({
            warehouse: this.mapper.toWarehouse(localWarehouse)
          })),
          catchError((error) =>
            of(WarehouseActions.createWarehouseFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Create Warehouse Success
   */
  createWarehouseSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WarehouseActions.createWarehouseSuccess),
        tap(({ warehouse }) => {
          this.toastr.showSuccess(`Warehouse "${warehouse.name}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Update Warehouse
   * Maps to LocalAgent UpdateWarehouseRequest format
   */
  updateWarehouse$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarehouseActions.updateWarehouse),
      exhaustMap(({ id, changes }) => {
        const request = this.mapper.toUpdateRequest(changes);
        return this.api.put<LocalWarehouse>(API_ENDPOINTS.WAREHOUSE.UPDATE(id), request).pipe(
          map((localWarehouse) => WarehouseActions.updateWarehouseSuccess({
            warehouse: this.mapper.toWarehouse(localWarehouse)
          })),
          catchError((error) =>
            of(WarehouseActions.updateWarehouseFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Update Warehouse Success
   */
  updateWarehouseSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WarehouseActions.updateWarehouseSuccess),
        tap(({ warehouse }) => {
          this.toastr.showSuccess(`Warehouse "${warehouse.name}" updated successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Delete Warehouse
   */
  deleteWarehouse$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarehouseActions.deleteWarehouse),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.WAREHOUSE.DELETE(id)).pipe(
          map(() => WarehouseActions.deleteWarehouseSuccess({ id })),
          catchError((error) =>
            of(WarehouseActions.deleteWarehouseFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Delete Warehouse Success
   */
  deleteWarehouseSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WarehouseActions.deleteWarehouseSuccess),
        tap(() => {
          this.toastr.showSuccess('Warehouse deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Search Warehouses (with debounce)
   * LocalAgent returns array directly
   */
  searchWarehouses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WarehouseActions.searchWarehouses),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<LocalWarehouse[]>(API_ENDPOINTS.WAREHOUSE.LIST, {
            search: query,
            take: 10,
          })
          .pipe(
            map((localWarehouses) =>
              WarehouseActions.searchWarehousesSuccess({
                warehouses: this.mapper.toWarehouses(localWarehouses)
              })
            ),
            catchError(() => of(WarehouseActions.searchWarehousesSuccess({ warehouses: [] })))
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
        WarehouseActions.setFilters,
        WarehouseActions.clearFilters,
        WarehouseActions.setPage,
        WarehouseActions.setPageSize
      ),
      map(() => WarehouseActions.loadWarehouses({}))
    )
  );

  /**
   * Show Error Toast
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          WarehouseActions.loadWarehousesFailure,
          WarehouseActions.loadWarehouseFailure,
          WarehouseActions.createWarehouseFailure,
          WarehouseActions.updateWarehouseFailure,
          WarehouseActions.deleteWarehouseFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
