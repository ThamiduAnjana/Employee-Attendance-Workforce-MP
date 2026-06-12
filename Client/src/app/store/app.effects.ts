import { AuthEffects } from './auth/auth.effects';
import { ProductsEffects } from './products/products.effects';
import { CartEffects } from './cart/cart.effects';
import { CustomersEffects } from './customers/customers.effects';
import { SuppliersEffects } from './suppliers/suppliers.effects';
import { BrandsEffects } from './brands/brands.effects';
import { UnitsEffects } from './units/units.effects';
import { CategoriesEffects } from './categories/categories.effects';
import { WarehouseEffects } from './warehouses/warehouse.effects';
import { UserEffects } from './users/user.effects';
import { RoleEffects } from './roles/role.effects';
import { PermissionEffects } from './permissions/permission.effects';

/**
 * Root Effects Array
 * Register all feature effects here
 */
export const appEffects = [
  AuthEffects,
  ProductsEffects,
  CartEffects,
  CustomersEffects,
  SuppliersEffects,
  BrandsEffects,
  UnitsEffects,
  CategoriesEffects,
  WarehouseEffects,
  UserEffects,
  RoleEffects,
  PermissionEffects,
];
