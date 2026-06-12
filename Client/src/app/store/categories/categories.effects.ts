import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap, debounceTime } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { CategoryMapperService } from '../../core/service/categories/category-mapper.service';
import { CategoriesActions } from './categories.actions';
import { LocalCategory } from './local-category.model';
import { selectCategoryFilters, selectCategoriesPagination } from './categories.selectors';

@Injectable()
export class CategoriesEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);
  private mapper = inject(CategoryMapperService);

  /**
   * Load Categories
   * LocalAgent returns array directly with search and take params
   */
  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.loadCategories),
      withLatestFrom(
        this.store.select(selectCategoriesPagination),
        this.store.select(selectCategoryFilters)
      ),
      exhaustMap(([action, pagination, filters]) => {
        const params = {
          search: filters.search || '',
          take: action.limit ?? pagination.pageSize,
        };

        return this.api
          .getWithParams<LocalCategory[]>(
            API_ENDPOINTS.CATEGORIES.LIST,
            params
          )
          .pipe(
            map((localCategories) =>
              CategoriesActions.loadCategoriesSuccess({
                categories: this.mapper.toCategories(localCategories),
                total: localCategories.length,
              })
            ),
            catchError((error) =>
              of(CategoriesActions.loadCategoriesFailure({ error: error.message }))
            )
          );
      })
    )
  );

  /**
   * Load Single Category
   * LocalAgent uses numeric serverId
   */
  loadCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.loadCategory),
      exhaustMap(({ id }) =>
        this.api.get<LocalCategory>(API_ENDPOINTS.CATEGORIES.DETAIL(id)).pipe(
          map((localCategory) => CategoriesActions.loadCategorySuccess({
            category: this.mapper.toCategory(localCategory)
          })),
          catchError((error) =>
            of(CategoriesActions.loadCategoryFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Create Category
   * Maps to LocalAgent CreateCategoryRequest format
   */
  createCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.createCategory),
      exhaustMap(({ category }) => {
        const request = this.mapper.toCreateRequest(category);
        return this.api.post<LocalCategory>(API_ENDPOINTS.CATEGORIES.CREATE, request).pipe(
          map((localCategory) => CategoriesActions.createCategorySuccess({
            category: this.mapper.toCategory(localCategory)
          })),
          catchError((error) =>
            of(CategoriesActions.createCategoryFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Create Category Success
   */
  createCategorySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CategoriesActions.createCategorySuccess),
        tap(({ category }) => {
          this.toastr.showSuccess(`Category "${category.name}" created successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Update Category
   * Maps to LocalAgent UpdateCategoryRequest format
   */
  updateCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.updateCategory),
      exhaustMap(({ id, changes }) => {
        const request = this.mapper.toUpdateRequest(changes);
        return this.api.put<LocalCategory>(API_ENDPOINTS.CATEGORIES.UPDATE(id), request).pipe(
          map((localCategory) => CategoriesActions.updateCategorySuccess({
            category: this.mapper.toCategory(localCategory)
          })),
          catchError((error) =>
            of(CategoriesActions.updateCategoryFailure({ error: error.message }))
          )
        );
      })
    )
  );

  /**
   * Update Category Success
   */
  updateCategorySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CategoriesActions.updateCategorySuccess),
        tap(({ category }) => {
          this.toastr.showSuccess(`Category "${category.name}" updated successfully.`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Delete Category
   */
  deleteCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.deleteCategory),
      exhaustMap(({ id }) =>
        this.api.delete(API_ENDPOINTS.CATEGORIES.DELETE(id)).pipe(
          map(() => CategoriesActions.deleteCategorySuccess({ id })),
          catchError((error) =>
            of(CategoriesActions.deleteCategoryFailure({ error: error.message }))
          )
        )
      )
    )
  );

  /**
   * Delete Category Success
   */
  deleteCategorySuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CategoriesActions.deleteCategorySuccess),
        tap(() => {
          this.toastr.showSuccess('Category deleted successfully.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Search Categories (with debounce)
   * LocalAgent returns array directly
   */
  searchCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.searchCategories),
      debounceTime(300),
      exhaustMap(({ query }) =>
        this.api
          .getWithParams<LocalCategory[]>(API_ENDPOINTS.CATEGORIES.LIST, {
            search: query,
            take: 10,
          })
          .pipe(
            map((localCategories) =>
              CategoriesActions.searchCategoriesSuccess({
                categories: this.mapper.toCategories(localCategories)
              })
            ),
            catchError(() => of(CategoriesActions.searchCategoriesSuccess({ categories: [] })))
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
        CategoriesActions.setFilters,
        CategoriesActions.clearFilters,
        CategoriesActions.setPage,
        CategoriesActions.setPageSize
      ),
      map(() => CategoriesActions.loadCategories({}))
    )
  );

  /**
   * Show Error Toast
   */
  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          CategoriesActions.loadCategoriesFailure,
          CategoriesActions.loadCategoryFailure,
          CategoriesActions.createCategoryFailure,
          CategoriesActions.updateCategoryFailure,
          CategoriesActions.deleteCategoryFailure
        ),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );
}
