import { ActionReducerMap, MetaReducer } from '@ngrx/store';
import { environment } from '../../environments/environment';

// Feature state imports
import { AuthState, authReducer } from './auth/auth.reducer';
import { ProductsState, productsReducer } from './products/products.reducer';
import { CartState, cartReducer } from './cart/cart.reducer';
import { CustomersState, customersReducer } from './customers/customers.reducer';
import { SuppliersState, suppliersReducer } from './suppliers/suppliers.reducer';
import { BrandsState, brandsReducer } from './brands/brands.reducer';
import { UnitsState, unitsReducer } from './units/units.reducer';
import { CategoriesState, categoriesReducer } from './categories/categories.reducer';
import { WarehousesState, warehousesReducer } from './warehouses/warehouse.reducer';
import { UsersState, usersReducer } from './users/user.reducer';
import { RolesState, rolesReducer } from './roles/role.reducer';
import { PermissionsState, permissionsReducer } from './permissions/permission.reducer';

/**
 * Root Application State
 */
export interface AppState {
  auth: AuthState;
  products: ProductsState;
  cart: CartState;
  customers: CustomersState;
  suppliers: SuppliersState;
  brands: BrandsState;
  units: UnitsState;
  categories: CategoriesState;
  warehouses: WarehousesState;
  users: UsersState;
  roles: RolesState;
  permissions: PermissionsState;
}

/**
 * Root Reducers
 */
export const reducers: ActionReducerMap<AppState> = {
  auth: authReducer,
  products: productsReducer,
  cart: cartReducer,
  customers: customersReducer,
  suppliers: suppliersReducer,
  brands: brandsReducer,
  units: unitsReducer,
  categories: categoriesReducer,
  warehouses: warehousesReducer,
  users: usersReducer,
  roles: rolesReducer,
  permissions: permissionsReducer,
};

/**
 * Meta Reducers (logging, etc.)
 */
export const metaReducers: MetaReducer<AppState>[] = !environment.production
  ? [logger]
  : [];

/**
 * Logger Meta Reducer (development only)
 */
export function logger(reducer: any): any {
  return (state: any, action: any) => {
    const result = reducer(state, action);
    console.groupCollapsed(action.type);
    console.log('prev state', state);
    console.log('action', action);
    console.log('next state', result);
    console.groupEnd();
    return result;
  };
}

// Re-export all store modules
export * from './auth';
export * from './products';
export * from './cart';
export * from './customers';
export * from './suppliers';
export * from './brands';
export * from './units';
export * from './categories';
export * from './warehouses';
export * from './users';
export * from './roles';
export * from './permissions';
