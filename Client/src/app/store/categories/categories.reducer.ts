import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Category, CategoryFilters } from './categories.model';
import { CategoriesActions } from './categories.actions';

/**
 * Categories State Interface
 */
export interface CategoriesState extends EntityState<Category> {
  selectedCategoryId: string | null;
  filters: CategoryFilters;
  searchResults: Category[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  isLoading: boolean;
  error: string | null;
}

/**
 * Entity Adapter
 */
export const categoriesAdapter: EntityAdapter<Category> = createEntityAdapter<Category>({
  selectId: (category) => category.id,
  sortComparer: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
});

/**
 * Initial State
 */
export const initialCategoriesState: CategoriesState = categoriesAdapter.getInitialState({
  selectedCategoryId: null,
  filters: {},
  searchResults: [],
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  },
  isLoading: false,
  error: null,
});

/**
 * Categories Reducer
 */
export const categoriesReducer = createReducer(
  initialCategoriesState,

  // Load Categories
  on(CategoriesActions.loadCategories, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(CategoriesActions.loadCategoriesSuccess, (state, { categories, total }) =>
    categoriesAdapter.setAll(categories, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(CategoriesActions.loadCategoriesFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single Category
  on(CategoriesActions.loadCategory, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(CategoriesActions.loadCategorySuccess, (state, { category }) =>
    categoriesAdapter.upsertOne(category, {
      ...state,
      selectedCategoryId: category.id,
      isLoading: false,
    })
  ),

  on(CategoriesActions.loadCategoryFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Create Category
  on(CategoriesActions.createCategory, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(CategoriesActions.createCategorySuccess, (state, { category }) =>
    categoriesAdapter.addOne(category, {
      ...state,
      selectedCategoryId: category.id,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(CategoriesActions.createCategoryFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Update Category
  on(CategoriesActions.updateCategory, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(CategoriesActions.updateCategorySuccess, (state, { category }) =>
    categoriesAdapter.updateOne(
      { id: category.id, changes: category },
      { ...state, isLoading: false }
    )
  ),

  on(CategoriesActions.updateCategoryFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Delete Category
  on(CategoriesActions.deleteCategory, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(CategoriesActions.deleteCategorySuccess, (state, { id }) =>
    categoriesAdapter.removeOne(id, {
      ...state,
      selectedCategoryId:
        state.selectedCategoryId === id ? null : state.selectedCategoryId,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(CategoriesActions.deleteCategoryFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Filters
  on(CategoriesActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(CategoriesActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  // Search
  on(CategoriesActions.searchCategoriesSuccess, (state, { categories }) => ({
    ...state,
    searchResults: categories,
  })),

  // Pagination
  on(CategoriesActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(CategoriesActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  // Selection
  on(CategoriesActions.selectCategory, (state, { id }) => ({
    ...state,
    selectedCategoryId: id,
  })),

  on(CategoriesActions.clearSelection, (state) => ({
    ...state,
    selectedCategoryId: null,
  })),

  // Clear Error
  on(CategoriesActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
