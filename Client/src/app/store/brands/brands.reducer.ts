import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Brand, BrandFilters } from './brands.model';
import { BrandsActions } from './brands.actions';

/**
 * Brands State Interface
 */
export interface BrandsState extends EntityState<Brand> {
  selectedBrandId: string | null;
  filters: BrandFilters;
  searchResults: Brand[];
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
export const brandsAdapter: EntityAdapter<Brand> = createEntityAdapter<Brand>({
  selectId: (brand) => brand.id,
  sortComparer: (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()),
});

/**
 * Initial State
 */
export const initialBrandsState: BrandsState = brandsAdapter.getInitialState({
  selectedBrandId: null,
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
 * Brands Reducer
 */
export const brandsReducer = createReducer(
  initialBrandsState,

  // Load Brands
  on(BrandsActions.loadBrands, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(BrandsActions.loadBrandsSuccess, (state, { brands, total }) =>
    brandsAdapter.setAll(brands, {
      ...state,
      pagination: {
        ...state.pagination,
        total,
        totalPages: Math.ceil(total / state.pagination.pageSize),
      },
      isLoading: false,
    })
  ),

  on(BrandsActions.loadBrandsFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Load Single Brand
  on(BrandsActions.loadBrand, (state) => ({
    ...state,
    isLoading: true,
  })),

  on(BrandsActions.loadBrandSuccess, (state, { brand }) =>
    brandsAdapter.upsertOne(brand, {
      ...state,
      selectedBrandId: brand.id,
      isLoading: false,
    })
  ),

  on(BrandsActions.loadBrandFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Create Brand
  on(BrandsActions.createBrand, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(BrandsActions.createBrandSuccess, (state, { brand }) =>
    brandsAdapter.addOne(brand, {
      ...state,
      selectedBrandId: brand.id,
      pagination: {
        ...state.pagination,
        total: state.pagination.total + 1,
      },
      isLoading: false,
    })
  ),

  on(BrandsActions.createBrandFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Update Brand
  on(BrandsActions.updateBrand, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(BrandsActions.updateBrandSuccess, (state, { brand }) =>
    brandsAdapter.updateOne(
      { id: brand.id, changes: brand },
      { ...state, isLoading: false }
    )
  ),

  on(BrandsActions.updateBrandFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Delete Brand
  on(BrandsActions.deleteBrand, (state) => ({
    ...state,
    isLoading: true,
    error: null,
  })),

  on(BrandsActions.deleteBrandSuccess, (state, { id }) =>
    brandsAdapter.removeOne(id, {
      ...state,
      selectedBrandId:
        state.selectedBrandId === id ? null : state.selectedBrandId,
      pagination: {
        ...state.pagination,
        total: state.pagination.total - 1,
      },
      isLoading: false,
    })
  ),

  on(BrandsActions.deleteBrandFailure, (state, { error }) => ({
    ...state,
    isLoading: false,
    error,
  })),

  // Filters
  on(BrandsActions.setFilters, (state, { filters }) => ({
    ...state,
    filters: { ...state.filters, ...filters },
    pagination: { ...state.pagination, page: 1 },
  })),

  on(BrandsActions.clearFilters, (state) => ({
    ...state,
    filters: {},
    pagination: { ...state.pagination, page: 1 },
  })),

  // Search
  on(BrandsActions.searchBrandsSuccess, (state, { brands }) => ({
    ...state,
    searchResults: brands,
  })),

  // Pagination
  on(BrandsActions.setPage, (state, { page }) => ({
    ...state,
    pagination: { ...state.pagination, page },
  })),

  on(BrandsActions.setPageSize, (state, { pageSize }) => ({
    ...state,
    pagination: { ...state.pagination, pageSize, page: 1 },
  })),

  // Selection
  on(BrandsActions.selectBrand, (state, { id }) => ({
    ...state,
    selectedBrandId: id,
  })),

  on(BrandsActions.clearSelection, (state) => ({
    ...state,
    selectedBrandId: null,
  })),

  // Clear Error
  on(BrandsActions.clearError, (state) => ({
    ...state,
    error: null,
  }))
);
