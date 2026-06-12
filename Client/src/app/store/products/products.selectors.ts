import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProductsState, productsAdapter } from './products.reducer';

/**
 * Feature Selector
 */
export const selectProductsState = createFeatureSelector<ProductsState>('products');

/**
 * Entity Selectors
 */
const { selectIds, selectEntities, selectAll, selectTotal } =
  productsAdapter.getSelectors();

export const selectProductIds = createSelector(selectProductsState, selectIds);
export const selectProductEntities = createSelector(selectProductsState, selectEntities);
export const selectAllProducts = createSelector(selectProductsState, selectAll);
export const selectProductsTotal = createSelector(selectProductsState, selectTotal);

/**
 * Loading & Error Selectors
 */
export const selectProductsLoading = createSelector(
  selectProductsState,
  (state) => state.isLoading
);

export const selectProductsError = createSelector(
  selectProductsState,
  (state) => state.error
);

/**
 * Single Product Selectors
 */
export const selectSelectedProductId = createSelector(
  selectProductsState,
  (state) => state.selectedProductId
);

export const selectSelectedProduct = createSelector(
  selectProductEntities,
  selectSelectedProductId,
  (entities, selectedId) => (selectedId ? entities[selectedId] : null)
);

export const selectProductById = (id: string) =>
  createSelector(selectProductEntities, (entities) => entities[id]);

/**
 * Selection Selectors
 */
export const selectSelectedProductIds = createSelector(
  selectProductsState,
  (state) => state.selectedProductIds
);

export const selectSelectedProducts = createSelector(
  selectProductEntities,
  selectSelectedProductIds,
  (entities, selectedIds) => selectedIds.map((id) => entities[id]!).filter(Boolean)
);

export const selectIsProductSelected = (id: string) =>
  createSelector(selectSelectedProductIds, (selectedIds) =>
    selectedIds.includes(id)
  );

export const selectAllProductsSelected = createSelector(
  selectProductIds,
  selectSelectedProductIds,
  (ids, selectedIds) => ids.length > 0 && ids.length === selectedIds.length
);

/**
 * Filter Selectors
 */
export const selectProductFilters = createSelector(
  selectProductsState,
  (state) => state.filters
);

export const selectProductSort = createSelector(
  selectProductsState,
  (state) => state.sort
);

export const selectFilteredProducts = createSelector(
  selectAllProducts,
  selectProductFilters,
  (products, filters) => {
    let filtered = [...products];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.sku.toLowerCase().includes(search) ||
          p.barcode?.toLowerCase().includes(search)
      );
    }

    if (filters.categoryId) {
      filtered = filtered.filter((p) => p.categoryId === filters.categoryId);
    }

    if (filters.brandId) {
      filtered = filtered.filter((p) => p.brandId === filters.brandId);
    }

    if (filters.status) {
      filtered = filtered.filter((p) => p.status === filters.status);
    }

    if (filters.minPrice !== undefined) {
      filtered = filtered.filter((p) => p.price >= filters.minPrice!);
    }

    if (filters.maxPrice !== undefined) {
      filtered = filtered.filter((p) => p.price <= filters.maxPrice!);
    }

    if (filters.lowStock) {
      filtered = filtered.filter(
        (p) => p.minQuantity && p.quantity <= p.minQuantity
      );
    }

    return filtered;
  }
);

/**
 * Pagination Selectors
 */
export const selectProductsPagination = createSelector(
  selectProductsState,
  (state) => state.pagination
);

export const selectCurrentPage = createSelector(
  selectProductsPagination,
  (pagination) => pagination.page
);

export const selectPageSize = createSelector(
  selectProductsPagination,
  (pagination) => pagination.pageSize
);

export const selectTotalProducts = createSelector(
  selectProductsPagination,
  (pagination) => pagination.total
);

export const selectTotalPages = createSelector(
  selectProductsPagination,
  (pagination) => pagination.totalPages
);

/**
 * Special Lists Selectors
 */
export const selectLowStockProducts = createSelector(
  selectProductsState,
  (state) => state.lowStockProducts
);

export const selectExpiredProducts = createSelector(
  selectProductsState,
  (state) => state.expiredProducts
);

/**
 * Stats Selectors
 */
export const selectProductsStats = createSelector(selectAllProducts, (products) => ({
  total: products.length,
  active: products.filter((p) => p.status === 'active').length,
  inactive: products.filter((p) => p.status === 'inactive').length,
  outOfStock: products.filter((p) => p.status === 'out_of_stock').length,
  totalValue: products.reduce((sum, p) => sum + p.price * p.quantity, 0),
}));
