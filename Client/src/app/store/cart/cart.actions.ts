import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Product } from '../products/products.model';
import { CartCustomer, CartDiscount, CartItem, HeldOrder, PaymentMethod } from './cart.model';

/**
 * Cart Actions
 */
export const CartActions = createActionGroup({
  source: 'Cart',
  events: {
    // Add/Remove Items
    'Add Item': props<{ product: Product; quantity?: number }>(),
    'Remove Item': props<{ itemId: string }>(),
    'Update Item Quantity': props<{ itemId: string; quantity: number }>(),
    'Increment Item': props<{ itemId: string }>(),
    'Decrement Item': props<{ itemId: string }>(),

    // Item Discount
    'Set Item Discount': props<{ itemId: string; discount: number; discountType: 'percentage' | 'fixed' }>(),
    'Clear Item Discount': props<{ itemId: string }>(),

    // Item Notes
    'Set Item Note': props<{ itemId: string; note: string }>(),

    // Customer
    'Set Customer': props<{ customer: CartCustomer }>(),
    'Clear Customer': emptyProps(),

    // Cart Discount
    'Apply Discount': props<{ discount: CartDiscount }>(),
    'Apply Coupon': props<{ code: string }>(),
    'Apply Coupon Success': props<{ discount: CartDiscount }>(),
    'Apply Coupon Failure': props<{ error: string }>(),
    'Remove Discount': emptyProps(),

    // Payment
    'Add Payment': props<{ payment: PaymentMethod }>(),
    'Remove Payment': props<{ index: number }>(),
    'Clear Payments': emptyProps(),

    // Order Note
    'Set Order Note': props<{ note: string }>(),

    // Clear Cart
    'Clear Cart': emptyProps(),

    // Hold Order
    'Hold Order': props<{ note?: string }>(),
    'Hold Order Success': props<{ order: HeldOrder }>(),
    'Recall Order': props<{ orderId: string }>(),
    'Delete Held Order': props<{ orderId: string }>(),
    'Load Held Orders': emptyProps(),
    'Load Held Orders Success': props<{ orders: HeldOrder[] }>(),

    // Checkout
    'Checkout': emptyProps(),
    'Checkout Success': props<{ orderId: string; invoiceNumber: string }>(),
    'Checkout Failure': props<{ error: string }>(),

    // Tax
    'Set Tax Rate': props<{ rate: number }>(),

    // Quick Sale
    'Quick Sale': props<{ amount: number }>(),
  },
});
