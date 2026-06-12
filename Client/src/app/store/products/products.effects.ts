import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { ProductMapperService } from '../../core/service/products/product-mapper.service';
import { ProductsActions } from './products.actions';
import { Product, ProductFormValue } from './products.model';
import { LocalProduct } from './local-product.model';
import { selectProductFilters, selectProductsPagination, selectProductSort } from './products.selectors';

@Injectable()
export class ProductsEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);
  private mapper = inject(ProductMapperService);

  /**
   * Load Products from LocalAgent
   * LocalAgent returns array directly, not { data, total }
   */
  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProducts),
      withLatestFrom(
        this.store.select(selectProductsPagination),
        this.store.select(selectProductFilters),
        this.store.select(selectProductSort)
      ),
      exhaustMap(([action, pagination, filters, sort]) => {
        const params = {
          search: filters.search ?? '',
          take: action.limit ?? pagination.pageSize ?? 100,
        };

        return this.api.getWithParams<LocalProduct[]>(
          API_ENDPOINTS.PRODUCTS.LIST,
          params
        ).pipe(
          map((localProducts) => {
            const products = this.mapper.toProducts(localProducts);
            return ProductsActions.loadProductsSuccess({
              products,
              total: products.length,
            });
          }),
          catchError((error) =>
            of(ProductsActions.loadProductsFailure({ error: error.message || 'Failed to load products' }))
          )
        );
      })
    )
  );

  /**
   * Load Single Product from LocalAgent
   */
  loadProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProduct),
      exhaustMap(({ id }) =>
        this.api.get<LocalProduct>(API_ENDPOINTS.PRODUCTS.DETAIL(id)).pipe(
          map((localProduct) => {
            const product = this.mapper.toProduct(localProduct);
            return ProductsActions.loadProductSuccess({ product });
          }),
          catchError((error) =>
            of(ProductsActions.loadProductFailure({ error: error.message || 'Failed to load product' }))
          )
        )
      )
    )
  );

  /**
   * Create Product via LocalAgent
   */
  createProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.createProduct),
      exhaustMap(({ productFormValue }) => {
        const request = this.mapper.toCreateRequest(productFormValue);
        return this.api.post<LocalProduct>(API_ENDPOINTS.PRODUCTS.CREATE, request).pipe(
          map((localProduct) => {
            const created = this.mapper.toProduct(localProduct);
            return ProductsActions.createProductSuccess({ product: created });
          }),
          catchError((error) =>
            of(ProductsActions.createProductFailure({ error: error.message || 'Failed to create product' }))
          )
        );
      })
    )
  );

  /**
   * Create Product Success
   */
  createProductSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductsActions.createProductSuccess),
        tap(({ product }) => {
          this.toastr.showSuccess(`Product "${product.name}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Update Product via LocalAgent
   */
  updateProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.updateProduct),
      exhaustMap(({ id, changes }) => {
        const request = this.mapper.toUpdateRequest(changes);
        return this.api.put<LocalProduct>(API_ENDPOINTS.PRODUCTS.UPDATE(id), request).pipe(
          map((localProduct) => {
            const product = this.mapper.toProduct(localProduct);
            return ProductsActions.updateProductSuccess({ product });
          }),
          catchError((error) =>
            of(ProductsActions.updateProductFailure({ error: error.message || 'Failed to update product' }))
          )
        );
      })
    )
  );

  /**
   * Update Product Success
   */
  updateProductSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductsActions.updateProductSuccess),
        tap(({ product }) => {
          this.toastr.showSuccess(`Product "${product.name}" updated successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Delete Product
   */
  deleteProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.deleteProduct),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.PRODUCTS.DELETE(id)).pipe(
          map(() => ProductsActions.deleteProductSuccess({ id })),
          catchError((error) =>
            of(ProductsActions.deleteProductFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Delete Product Success
   */
  deleteProductSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ProductsActions.deleteProductSuccess),
        tap(() => {
          this.toastr.showSuccess('Product deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Bulk Delete Products
   */
  deleteProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.deleteProducts),
      exhaustMap(({ ids }) =>
        this.api.post<void>(`${API_ENDPOINTS.PRODUCTS.LIST}/bulk-delete`, { ids }).pipe(
          map(() => ProductsActions.deleteProductsSuccess({ ids })),
          catchError((error) =>
            of(ProductsActions.deleteProductsFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Reload on Filter/Sort/Page Change
   */
  reloadOnChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        ProductsActions.setFilters,
        ProductsActions.clearFilters,
        ProductsActions.setSort,
        ProductsActions.setPage,
        ProductsActions.setPageSize
      ),
      map(() => ProductsActions.loadProducts({}))
    )
  );

  /**
   * Load Low Stock Products
   */
  loadLowStockProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadLowStockProducts),
      exhaustMap(() =>
        this.api.get<{ data: Product[] }>(API_ENDPOINTS.PRODUCTS.LOW_STOCK).pipe(
          map((response) =>
            ProductsActions.loadLowStockProductsSuccess({ products: response.data })
          ),
          catchError(() => of({ type: 'NO_OP' }))
        )
      )
    )
  );

  /**
   * Load Expired Products
   */
  loadExpiredProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadExpiredProducts),
      exhaustMap(() =>
        this.api.get<{ data: Product[] }>(API_ENDPOINTS.PRODUCTS.EXPIRED).pipe(
          map((response) =>
            ProductsActions.loadExpiredProductsSuccess({ products: response.data })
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
          ProductsActions.loadProductsFailure,
          ProductsActions.loadProductFailure,
          ProductsActions.createProductFailure,
          ProductsActions.updateProductFailure,
          ProductsActions.deleteProductFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
