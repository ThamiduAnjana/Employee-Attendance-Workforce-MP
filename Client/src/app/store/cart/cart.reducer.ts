import { createReducer, on } from '@ngrx/store';
import { CartActions } from './cart.actions';
import { CartCustomer, CartDiscount, CartItem, HeldOrder, PaymentMethod } from './cart.model';

/**
 * Cart State Interface
 */
export interface CartState {
  items: CartItem[];
  customer: CartCustomer | null;
  discount: CartDiscount | null;
  payments: PaymentMethod[];
  note: string;
  taxRate: number;
  heldOrders: HeldOrder[];
  isProcessing: boolean;
  error: string | null;
  lastOrderId: string | null;
  lastInvoiceNumber: string | null;
}

/**
 * Initial Cart State
 */
export const initialCartState: CartState = {
  items: [],
  customer: null,
  discount: null,
  payments: [],
  note: '',
  taxRate: 0,
  heldOrders: [],
  isProcessing: false,
  error: null,
  lastOrderId: null,
  lastInvoiceNumber: null,
};

/**
 * Helper: Calculate item totals
 */
function calculateItemTotals(item: CartItem, taxRate: number): CartItem {
  const subtotal = item.unitPrice * item.quantity;
  let discountAmount = 0;

  if (item.discount > 0) {
    discountAmount =
      item.discountType === 'percentage'
        ? subtotal * (item.discount / 100)
        : item.discount;
  }

  const taxableAmount = subtotal - discountAmount;
  const tax = taxableAmount * (taxRate / 100);
  const total = taxableAmount + tax;

  return {
    ...item,
    subtotal,
    tax,
    total,
  };
}

/**
 * Helper: Generate unique ID (simple version without uuid)
 */
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Cart Reducer
 */
export const cartReducer = createReducer(
  initialCartState,

  // Add Item
  on(CartActions.addItem, (state, { product, quantity = 1 }) => {
    const existingItemIndex = state.items.findIndex(
      (item) => item.productId === product.id
    );

    let updatedItems: CartItem[];

    if (existingItemIndex >= 0) {
      // Increment existing item
      updatedItems = state.items.map((item, index) =>
        index === existingItemIndex
          ? calculateItemTotals(
              { ...item, quantity: item.quantity + quantity },
              state.taxRate
            )
          : item
      );
    } else {
      // Add new item
      const newItem: CartItem = calculateItemTotals(
        {
          id: generateId(),
          productId: product.id,
          product,
          quantity,
          unitPrice: product.price,
          discount: product.discount || 0,
          discountType: product.discountType || 'percentage',
          tax: 0,
          subtotal: 0,
          total: 0,
        },
        state.taxRate
      );
      updatedItems = [...state.items, newItem];
    }

    return { ...state, items: updatedItems };
  }),

  // Remove Item
  on(CartActions.removeItem, (state, { itemId }) => ({
    ...state,
    items: state.items.filter((item) => item.id !== itemId),
  })),

  // Update Item Quantity
  on(CartActions.updateItemQuantity, (state, { itemId, quantity }) => ({
    ...state,
    items: state.items.map((item) =>
      item.id === itemId
        ? calculateItemTotals({ ...item, quantity: Math.max(1, quantity) }, state.taxRate)
        : item
    ),
  })),

  // Increment Item
  on(CartActions.incrementItem, (state, { itemId }) => ({
    ...state,
    items: state.items.map((item) =>
      item.id === itemId
        ? calculateItemTotals({ ...item, quantity: item.quantity + 1 }, state.taxRate)
        : item
    ),
  })),

  // Decrement Item
  on(CartActions.decrementItem, (state, { itemId }) => ({
    ...state,
    items: state.items.map((item) =>
      item.id === itemId && item.quantity > 1
        ? calculateItemTotals({ ...item, quantity: item.quantity - 1 }, state.taxRate)
        : item
    ),
  })),

  // Set Item Discount
  on(CartActions.setItemDiscount, (state, { itemId, discount, discountType }) => ({
    ...state,
    items: state.items.map((item) =>
      item.id === itemId
        ? calculateItemTotals({ ...item, discount, discountType }, state.taxRate)
        : item
    ),
  })),

  // Clear Item Discount
  on(CartActions.clearItemDiscount, (state, { itemId }) => ({
    ...state,
    items: state.items.map((item) =>
      item.id === itemId
        ? calculateItemTotals({ ...item, discount: 0 }, state.taxRate)
        : item
    ),
  })),

  // Set Item Note
  on(CartActions.setItemNote, (state, { itemId, note }) => ({
    ...state,
    items: state.items.map((item) =>
      item.id === itemId ? { ...item, notes: note } : item
    ),
  })),

  // Customer
  on(CartActions.setCustomer, (state, { customer }) => ({
    ...state,
    customer,
  })),

  on(CartActions.clearCustomer, (state) => ({
    ...state,
    customer: null,
  })),

  // Cart Discount
  on(CartActions.applyDiscount, (state, { discount }) => ({
    ...state,
    discount,
  })),

  on(CartActions.applyCouponSuccess, (state, { discount }) => ({
    ...state,
    discount,
  })),

  on(CartActions.applyCouponFailure, (state, { error }) => ({
    ...state,
    error,
  })),

  on(CartActions.removeDiscount, (state) => ({
    ...state,
    discount: null,
  })),

  // Payment
  on(CartActions.addPayment, (state, { payment }) => ({
    ...state,
    payments: [...state.payments, payment],
  })),

  on(CartActions.removePayment, (state, { index }) => ({
    ...state,
    payments: state.payments.filter((_, i) => i !== index),
  })),

  on(CartActions.clearPayments, (state) => ({
    ...state,
    payments: [],
  })),

  // Order Note
  on(CartActions.setOrderNote, (state, { note }) => ({
    ...state,
    note,
  })),

  // Tax Rate
  on(CartActions.setTaxRate, (state, { rate }) => ({
    ...state,
    taxRate: rate,
    items: state.items.map((item) => calculateItemTotals(item, rate)),
  })),

  // Clear Cart
  on(CartActions.clearCart, (state) => ({
    ...initialCartState,
    heldOrders: state.heldOrders,
    taxRate: state.taxRate,
  })),

  // Hold Order
  on(CartActions.holdOrderSuccess, (state, { order }) => ({
    ...initialCartState,
    heldOrders: [...state.heldOrders, order],
    taxRate: state.taxRate,
  })),

  // Recall Order
  on(CartActions.recallOrder, (state, { orderId }) => {
    const order = state.heldOrders.find((o) => o.id === orderId);
    if (!order) return state;

    return {
      ...state,
      items: order.items,
      customer: order.customer,
      discount: order.discount,
      note: order.note,
      heldOrders: state.heldOrders.filter((o) => o.id !== orderId),
    };
  }),

  // Delete Held Order
  on(CartActions.deleteHeldOrder, (state, { orderId }) => ({
    ...state,
    heldOrders: state.heldOrders.filter((o) => o.id !== orderId),
  })),

  // Load Held Orders
  on(CartActions.loadHeldOrdersSuccess, (state, { orders }) => ({
    ...state,
    heldOrders: orders,
  })),

  // Checkout
  on(CartActions.checkout, (state) => ({
    ...state,
    isProcessing: true,
    error: null,
  })),

  on(CartActions.checkoutSuccess, (state, { orderId, invoiceNumber }) => ({
    ...initialCartState,
    heldOrders: state.heldOrders,
    taxRate: state.taxRate,
    lastOrderId: orderId,
    lastInvoiceNumber: invoiceNumber,
  })),

  on(CartActions.checkoutFailure, (state, { error }) => ({
    ...state,
    isProcessing: false,
    error,
  }))
);
