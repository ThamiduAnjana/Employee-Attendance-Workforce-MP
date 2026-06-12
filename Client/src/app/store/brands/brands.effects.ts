import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { BrandMapperService } from '../../core/service/brands/brand-mapper.service';
import { BrandsActions } from './brands.actions';
import { LocalBrand } from './local-brand.model';
import { selectBrandFilters, selectBrandsPagination } from './brands.selectors';

@Injectable()
export class BrandsEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);
  private mapper = inject(BrandMapperService);

  /**
   * Load Brands
   * LocalAgent returns array directly with search and take params
   */
  loadBrands$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BrandsActions.loadBrands),
      withLatestFrom(
        this.store.select(selectBrandsPagination),
        this.store.select(selectBrandFilters)
      ),
      exhaustMap(([action, pagination, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? pagination.pageSize,
        };

        return this.api
          .getWithParams<LocalBrand[]>(
            API_ENDPOINTS.BRANDS.LIST,
            params
          )
          .pipe(
            map((localBrands) =>
              BrandsActions.loadBrandsSuccess({
                brands: this.mapper.toBrands(localBrands),
                total: localBrands.length,
              })
            ),
            catchError((error) =>
              of(BrandsActions.loadBrandsFailure({ error: error.message }))
            )
          );
      })
    )
  );

  /**
   * Load Single Brand
   * LocalAgent uses numeric serverId
   */
  loadBrand$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BrandsActions.loadBrand),
      exhaustMap(({ id }) =>
        this.api.get<LocalBrand>(API_ENDPOINTS.BRANDS.DETAIL(id)).pipe(
          map((localBrand) => BrandsActions.loadBrandSuccess({
            brand: this.mapper.toBrand(localBrand)
          })),
          catchError((error) =>
            of(BrandsActions.loadBrandFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Create Brand
   * Maps to LocalAgent CreateBrandRequest format
   */
  createBrand$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BrandsActions.createBrand),
      exhaustMap(({ brand }) => {
        const request = this.mapper.toCreateRequest(brand);
        return this.api.post<LocalBrand>(API_ENDPOINTS.BRANDS.CREATE, request).pipe(
          map((localBrand) => BrandsActions.createBrandSuccess({
            brand: this.mapper.toBrand(localBrand)
          })),
          catchError((error) =>
            of(BrandsActions.createBrandFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Create Brand Success
   */
  createBrandSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BrandsActions.createBrandSuccess),
        tap(({ brand }) => {
          this.toastr.showSuccess(`Brand "${brand.name}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Update Brand
   * Maps to LocalAgent UpdateBrandRequest format
   */
  updateBrand$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BrandsActions.updateBrand),
      exhaustMap(({ id, changes }) => {
        const request = this.mapper.toUpdateRequest(changes);
        return this.api.put<LocalBrand>(API_ENDPOINTS.BRANDS.UPDATE(id), request).pipe(
          map((localBrand) => BrandsActions.updateBrandSuccess({
            brand: this.mapper.toBrand(localBrand)
          })),
          catchError((error) =>
            of(BrandsActions.updateBrandFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Update Brand Success
   */
  updateBrandSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BrandsActions.updateBrandSuccess),
        tap(({ brand }) => {
          this.toastr.showSuccess(`Brand "${brand.name}" updated successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Delete Brand
   */
  deleteBrand$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BrandsActions.deleteBrand),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.BRANDS.DELETE(id)).pipe(
          map(() => BrandsActions.deleteBrandSuccess({ id })),
          catchError((error) =>
            of(BrandsActions.deleteBrandFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Delete Brand Success
   */
  deleteBrandSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BrandsActions.deleteBrandSuccess),
        tap(() => {
          this.toastr.showSuccess('Brand deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Search Brands (with debounce)
   * LocalAgent returns array directly
   */
  searchBrands$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BrandsActions.searchBrands),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<LocalBrand[]>(API_ENDPOINTS.BRANDS.LIST, {
            search: query,
            take: 10,
          })
          .pipe(
            map((localBrands) =>
              BrandsActions.searchBrandsSuccess({
                brands: this.mapper.toBrands(localBrands)
              })
            ),
            catchError(() => of(BrandsActions.searchBrandsSuccess({ brands: [] })))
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
        BrandsActions.setFilters,
        BrandsActions.clearFilters,
        BrandsActions.setPage,
        BrandsActions.setPageSize
      ),
      map(() => BrandsActions.loadBrands({}))
    )
  );

  /**
   * Show Error Toast
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          BrandsActions.loadBrandsFailure,
          BrandsActions.loadBrandFailure,
          BrandsActions.createBrandFailure,
          BrandsActions.updateBrandFailure,
          BrandsActions.deleteBrandFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
