import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Product, ProductFilters, ProductFormValue, ProductSort } from './products.model';

/**
 * Products Actions
 */
export const ProductsActions = createActionGroup({
  source: 'Products',
  events: {
    // Load Products
    'Load Products': props<{ page?: number; limit?: number }>(),
    'Load Products Success': props<{ products: Product[]; total: number }>(),
    'Load Products Failure': props<{ error: string }>(),

    // Load Single Product
    'Load Product': props<{ id: string }>(),
    'Load Product Success': props<{ product: Product }>(),
    'Load Product Failure': props<{ error: string }>(),

    // Create Product
    'Create Product': props<{ productFormValue: Partial<ProductFormValue> }>(),
    'Create Product Success': props<{ product: Product }>(),
    'Create Product Failure': props<{ error: string }>(),

    // Update Product
    'Update Product': props<{ id: string; changes: Partial<Product> }>(),
    'Update Product Success': props<{ product: Product }>(),
    'Update Product Failure': props<{ error: string }>(),

    // Delete Product
    'Delete Product': props<{ id: string }>(),
    'Delete Product Success': props<{ id: string }>(),
    'Delete Product Failure': props<{ error: string }>(),

    // Bulk Delete
    'Delete Products': props<{ ids: string[] }>(),
    'Delete Products Success': props<{ ids: string[] }>(),
    'Delete Products Failure': props<{ error: string }>(),

    // Search & Filter
    'Set Filters': props<{ filters: ProductFilters }>(),
    'Clear Filters': emptyProps(),
    'Set Sort': props<{ sort: ProductSort }>(),

    // Pagination
    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    // Selection
    'Select Product': props<{ id: string }>(),
    'Deselect Product': props<{ id: string }>(),
    'Select All Products': emptyProps(),
    'Deselect All Products': emptyProps(),

    // Stock
    'Update Stock': props<{ id: string; quantity: number }>(),
    'Update Stock Success': props<{ product: Product }>(),
    'Update Stock Failure': props<{ error: string }>(),

    // Low Stock
    'Load Low Stock Products': emptyProps(),
    'Load Low Stock Products Success': props<{ products: Product[] }>(),

    // Expired Products
    'Load Expired Products': emptyProps(),
    'Load Expired Products Success': props<{ products: Product[] }>(),

    // Clear Error
    'Clear Error': emptyProps(),
  },
});
