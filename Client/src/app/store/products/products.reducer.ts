import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Product, ProductFilters, ProductSort } from './products.model';
import { ProductsActions } from './products.actions';

/**
 * Products State Interface (extends EntityState)
 */
export interface ProductsState extends EntityState<Product> {
  selectedProductId: string | null;
  selectedProductIds: string[];
  filters: ProductFilters;
  sort: ProductSort;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  lowStockProducts: Product[];
  expiredProducts: Product[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Entity Adapter
 */
export const productsAdapter: EntityAdapter<Product> = createEntityAdapter<Product>({
  selectId: (product) => product.id,
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

/**
 * Initial State
 */
export const initialProductsState: ProductsState = productsAdapter.getInitialState({
  selectedProductId: null,
  selectedProductIds: [],
  filters: {},
  sort: { field: 'name', order: 'asc' },
  pagination: {
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  },
  lowStockProducts: [],
  expiredProducts: [],
  isLoading: false,
  error: null,
});

/**
 * Products Reducer
 */
export const productsReducer = createReducer(
  initialProductsState,

  // Load Products
  on(ProductsActions.loadProducts, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(ProductsActions.loadProductsSuccess, (state, { products, total }) =>
    productsAdapter.setAll(products, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(ProductsActions.loadProductsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single Product
  on(ProductsActions.loadProduct, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(ProductsActions.loadProductSuccess, (state, { product }) =>
    productsAdapter.upsertOne(product, {
      ...state,
      selectedProductId: product.id,
      isLoading: false,
    })
  ),

  on(ProductsActions.loadProductFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Create Product
  on(ProductsActions.createProduct, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(ProductsActions.createProductSuccess, (state, { product }) =>
    productsAdapter.addOne(product, {
      ...state,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(ProductsActions.createProductFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Update Product
  on(ProductsActions.updateProduct, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(ProductsActions.updateProductSuccess, (state, { product }) =>
    productsAdapter.updateOne(
      { id: product.id, changes: product },
      { ...state, isLoading: false }
    )
  ),

  on(ProductsActions.updateProductFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Delete Product
  on(ProductsActions.deleteProduct, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(ProductsActions.deleteProductSuccess, (state, { id }) =>
    productsAdapter.removeOne(id, {
      ...state,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(ProductsActions.deleteProductFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Bulk Delete
  on(ProductsActions.deleteProducts, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(ProductsActions.deleteProductsSuccess, (state, { ids }) =>
    productsAdapter.removeMany(ids, {
      ...state,
      selectedProductIds: [],
      pagination: {
        ...state.pagination,
        total: state.pagination.total - ids.length,
      },
      isLoading: false,
    })
  ),

  on(ProductsActions.deleteProductsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Filters & Sort
  on(ProductsActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(ProductsActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  on(ProductsActions.setSort, (state, { sort }) => ({
    ...state,
    sort,
  })),

  // Pagination
  on(ProductsActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(ProductsActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  // Selection
  on(ProductsActions.selectProduct, (state, { id }) => ({
    ...state,
    selectedProductIds: [...state.selectedProductIds, id],
  })),

  on(ProductsActions.deselectProduct, (state, { id }) => ({
    ...state,
    selectedProductIds: state.selectedProductIds.filter((pid) => pid !== id),
  })),

  on(ProductsActions.selectAllProducts, (state) => ({
    ...state,
    selectedProductIds: state.ids as string[],
  })),

  on(ProductsActions.deselectAllProducts, (state) => ({
    ...state,
    selectedProductIds: [],
  })),

  // Update Stock
  on(ProductsActions.updateStockSuccess, (state, { product }) =>
    productsAdapter.updateOne(
      { id: product.id, changes: { quantity: product.quantity } },
      state
    )
  ),

  // Low Stock & Expired
  on(ProductsActions.loadLowStockProductsSuccess, (state, { products }) => ({
    ...state,
    lowStockProducts: products,
  })),

  on(ProductsActions.loadExpiredProductsSuccess, (state, { products }) => ({
    ...state,
    expiredProducts: products,
  })),

  // Clear Error
  on(ProductsActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
