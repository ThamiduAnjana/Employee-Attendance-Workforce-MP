import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CartState } from './cart.reducer';
import { CartSummary } from './cart.model';

/**
 * Feature Selector
 */
export const selectCartState = createFeatureSelector<CartState>('cart');

/**
 * Items Selectors
 */
export const selectCartItems = createSelector(
  selectCartState,
  (state) => state.items
);

export const selectCartItemsCount = createSelector(
  selectCartItems,
  (items) => items.reduce((count, item) => count + item.quantity, 0)
);

export const selectCartItemById = (itemId: string) =>
  createSelector(selectCartItems, (items) =>
    items.find((item) => item.id === itemId)
  );

export const selectIsCartEmpty = createSelector(
  selectCartItems,
  (items) => items.length === 0
);

/**
 * Customer Selector
 */
export const selectCartCustomer = createSelector(
  selectCartState,
  (state) => state.customer
);

/**
 * Discount Selector
 */
export const selectCartDiscount = createSelector(
  selectCartState,
  (state) => state.discount
);

/**
 * Payments Selectors
 */
export const selectCartPayments = createSelector(
  selectCartState,
  (state) => state.payments
);

export const selectTotalPaid = createSelector(
  selectCartPayments,
  (payments) => payments.reduce((sum, p) => sum + p.amount, 0)
);

/**
 * Tax Rate Selector
 */
export const selectTaxRate = createSelector(
  selectCartState,
  (state) => state.taxRate
);

/**
 * Order Note Selector
 */
export const selectOrderNote = createSelector(
  selectCartState,
  (state) => state.note
);

/**
 * Cart Summary Selector
 */
export const selectCartSummary = createSelector(
  selectCartItems,
  selectCartDiscount,
  selectCartPayments,
  (items, discount, payments): CartSummary => {
    const itemsCount = items.reduce((count, item) => count + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const taxTotal = items.reduce((sum, item) => sum + item.tax, 0);

    // Calculate cart-level discount
    let discountTotal = items.reduce(
      (sum, item) =>
        sum +
        (item.discountType === 'percentage'
          ? item.subtotal * (item.discount / 100)
          : item.discount),
      0
    );

    // Add cart discount
    if (discount) {
      const cartDiscountAmount =
        discount.type === 'percentage'
          ? (subtotal - discountTotal) * (discount.value / 100)
          : discount.value;
      discountTotal += cartDiscountAmount;
    }

    const grandTotal = subtotal - discountTotal + taxTotal;
    const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const changeAmount = paidAmount > grandTotal ? paidAmount - grandTotal : 0;
    const dueAmount = paidAmount < grandTotal ? grandTotal - paidAmount : 0;

    return {
      itemsCount,
      subtotal,
      taxTotal,
      discountTotal,
      grandTotal,
      paidAmount,
      changeAmount,
      dueAmount,
    };
  }
);

/**
 * Grand Total Selector
 */
export const selectGrandTotal = createSelector(
  selectCartSummary,
  (summary) => summary.grandTotal
);

/**
 * Due Amount Selector
 */
export const selectDueAmount = createSelector(
  selectCartSummary,
  (summary) => summary.dueAmount
);

/**
 * Can Checkout Selector
 */
export const selectCanCheckout = createSelector(
  selectCartItems,
  selectCartSummary,
  (items, summary) => items.length > 0 && summary.dueAmount <= 0
);

/**
 * Processing Selector
 */
export const selectIsProcessing = createSelector(
  selectCartState,
  (state) => state.isProcessing
);

/**
 * Error Selector
 */
export const selectCartError = createSelector(
  selectCartState,
  (state) => state.error
);

/**
 * Held Orders Selectors
 */
export const selectHeldOrders = createSelector(
  selectCartState,
  (state) => state.heldOrders
);

export const selectHeldOrdersCount = createSelector(
  selectHeldOrders,
  (orders) => orders.length
);

export const selectHeldOrderById = (orderId: string) =>
  createSelector(selectHeldOrders, (orders) =>
    orders.find((order) => order.id === orderId)
  );

/**
 * Last Order Selectors
 */
export const selectLastOrderId = createSelector(
  selectCartState,
  (state) => state.lastOrderId
);

export const selectLastInvoiceNumber = createSelector(
  selectCartState,
  (state) => state.lastInvoiceNumber
);
