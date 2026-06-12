import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { UnitMapperService } from '../../core/service/units/unit-mapper.service';
import { UnitsActions } from './units.actions';
import { LocalUnit } from './local-unit.model';
import { selectUnitFilters, selectUnitsPagination } from './units.selectors';

@Injectable()
export class UnitsEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);
  private mapper = inject(UnitMapperService);

  /**
   * Load Units
   * LocalAgent returns array directly with search and take params
   */
  loadUnits$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActions.loadUnits),
      withLatestFrom(
        this.store.select(selectUnitsPagination),
        this.store.select(selectUnitFilters)
      ),
      exhaustMap(([action, pagination, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? pagination.pageSize,
        };

        return this.api
          .getWithParams<LocalUnit[]>(
            API_ENDPOINTS.UNITS.LIST,
            params
          )
          .pipe(
            map((localUnits) =>
              UnitsActions.loadUnitsSuccess({
                units: this.mapper.toUnits(localUnits),
                total: localUnits.length,
              })
            ),
            catchError((error) =>
              of(UnitsActions.loadUnitsFailure({ error: error.message }))
            )
          );
      })
    )
  );

  /**
   * Load Single Unit
   * LocalAgent uses numeric serverId
   */
  loadUnit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActions.loadUnit),
      exhaustMap(({ id }) =>
        this.api.get<LocalUnit>(API_ENDPOINTS.UNITS.DETAIL(id)).pipe(
          map((localUnit) => UnitsActions.loadUnitSuccess({
            unit: this.mapper.toUnit(localUnit)
          })),
          catchError((error) =>
            of(UnitsActions.loadUnitFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Create Unit
   * Maps to LocalAgent CreateUomRequest format
   */
  createUnit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActions.createUnit),
      exhaustMap(({ unit }) => {
        const request = this.mapper.toCreateRequest(unit);
        return this.api.post<LocalUnit>(API_ENDPOINTS.UNITS.LIST, request).pipe(
          map((localUnit) => UnitsActions.createUnitSuccess({
            unit: this.mapper.toUnit(localUnit)
          })),
          catchError((error) =>
            of(UnitsActions.createUnitFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Create Unit Success
   */
  createUnitSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UnitsActions.createUnitSuccess),
        tap(({ unit }) => {
          this.toastr.showSuccess(`Unit "${unit.name}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Update Unit
   * Maps to LocalAgent UpdateUomRequest format
   */
  updateUnit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActions.updateUnit),
      exhaustMap(({ id, changes }) => {
        const request = this.mapper.toUpdateRequest(changes);
        return this.api.put<LocalUnit>(API_ENDPOINTS.UNITS.DETAIL(id), request).pipe(
          map((localUnit) => UnitsActions.updateUnitSuccess({
            unit: this.mapper.toUnit(localUnit)
          })),
          catchError((error) =>
            of(UnitsActions.updateUnitFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Update Unit Success
   */
  updateUnitSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UnitsActions.updateUnitSuccess),
        tap(({ unit }) => {
          this.toastr.showSuccess(`Unit "${unit.name}" updated successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Delete Unit
   */
  deleteUnit$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActions.deleteUnit),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.UNITS.DETAIL(id)).pipe(
          map(() => UnitsActions.deleteUnitSuccess({ id })),
          catchError((error) =>
            of(UnitsActions.deleteUnitFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Delete Unit Success
   */
  deleteUnitSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UnitsActions.deleteUnitSuccess),
        tap(() => {
          this.toastr.showSuccess('Unit deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Search Units (with debounce)
   * LocalAgent returns array directly
   */
  searchUnits$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UnitsActions.searchUnits),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<LocalUnit[]>(API_ENDPOINTS.UNITS.LIST, {
            search: query,
            take: 10,
          })
          .pipe(
            map((localUnits) =>
              UnitsActions.searchUnitsSuccess({
                units: this.mapper.toUnits(localUnits)
              })
            ),
            catchError(() => of(UnitsActions.searchUnitsSuccess({ units: [] })))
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
        UnitsActions.setFilters,
        UnitsActions.clearFilters,
        UnitsActions.setPage,
        UnitsActions.setPageSize
      ),
      map(() => UnitsActions.loadUnits({}))
    )
  );

  /**
   * Show Error Toast
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          UnitsActions.loadUnitsFailure,
          UnitsActions.loadUnitFailure,
          UnitsActions.createUnitFailure,
          UnitsActions.updateUnitFailure,
          UnitsActions.deleteUnitFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
