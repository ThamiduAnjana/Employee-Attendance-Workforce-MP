import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, exhaustMap, catchError, withLatestFrom, tap } from 'rxjs/operators';
import { ApiService } from '../../core/service/api/api.service';
import { API_ENDPOINTS } from '../../core/service/api/endpoints';
import { ToastersService } from '../../core/service/toastr/toasters.service';
import { CartActions } from './cart.actions';
import { HeldOrder } from './cart.model';
import {
  selectCartCustomer,
  selectCartDiscount,
  selectCartItems,
  selectCartPayments,
  selectCartSummary,
  selectOrderNote,
} from './cart.selectors';

@Injectable()
export class CartEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);
  private api = inject(ApiService);
  private toastr = inject(ToastersService);

  /**
   * Apply Coupon Code
   */
  applyCoupon$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.applyCoupon),
      exhaustMap(({ code }) =>
        this.api
          .post<{ discount: { type: 'percentage' | 'fixed'; value: number; description: string } }>(
            API_ENDPOINTS.COUPONS.VALIDATE,
            { code }
          )
          .pipe(
            map((response) =>
              CartActions.applyCouponSuccess({
                discount: {
                  ...response.discount,
                  code,
                },
              })
            ),
            catchError((error) =>
              of(CartActions.applyCouponFailure({ error: error.message || 'Invalid coupon' }))
            )
          )
      )
    )
  );

  /**
   * Coupon Success Toast
   */
  applyCouponSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartActions.applyCouponSuccess),
        tap(({ discount }) => {
          const discountText =
            discount.type === 'percentage'
              ? `${discount.value}% off`
              : `$${discount.value} off`;
          this.toastr.showSuccess(`Coupon applied! ${discountText}`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Coupon Failure Toast
   */
  applyCouponFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartActions.applyCouponFailure),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );

  /**
   * Hold Order
   */
  holdOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.holdOrder),
      withLatestFrom(
        this.store.select(selectCartItems),
        this.store.select(selectCartCustomer),
        this.store.select(selectCartDiscount),
        this.store.select(selectOrderNote),
        this.store.select(selectCartSummary)
      ),
      map(([action, items, customer, discount, note, summary]) => {
        const order: HeldOrder = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          items,
          customer,
          discount,
          note: action.note || note,
          createdAt: new Date().toISOString(),
          summary,
        };

        // Save to localStorage
        const heldOrders = JSON.parse(localStorage.getItem('held_orders') || '[]');
        heldOrders.push(order);
        localStorage.setItem('held_orders', JSON.stringify(heldOrders));

        return CartActions.holdOrderSuccess({ order });
      })
    )
  );

  /**
   * Hold Order Success Toast
   */
  holdOrderSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartActions.holdOrderSuccess),
        tap(() => {
          this.toastr.showSuccess('Order has been held.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Load Held Orders from localStorage
   */
  loadHeldOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.loadHeldOrders),
      map(() => {
        const orders: HeldOrder[] = JSON.parse(
          localStorage.getItem('held_orders') || '[]'
        );
        return CartActions.loadHeldOrdersSuccess({ orders });
      })
    )
  );

  /**
   * Delete Held Order - Update localStorage
   */
  deleteHeldOrder$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartActions.deleteHeldOrder),
        tap(({ orderId }) => {
          const orders: HeldOrder[] = JSON.parse(
            localStorage.getItem('held_orders') || '[]'
          );
          const filtered = orders.filter((o) => o.id !== orderId);
          localStorage.setItem('held_orders', JSON.stringify(filtered));
          this.toastr.showInfo('Held order deleted.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Recall Order - Update localStorage
   */
  recallOrder$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartActions.recallOrder),
        tap(({ orderId }) => {
          const orders: HeldOrder[] = JSON.parse(
            localStorage.getItem('held_orders') || '[]'
          );
          const filtered = orders.filter((o) => o.id !== orderId);
          localStorage.setItem('held_orders', JSON.stringify(filtered));
          this.toastr.showInfo('Order recalled to cart.');
        })
      ),
    { dispatch: false }
  );

  /**
   * Checkout
   */
  checkout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CartActions.checkout),
      withLatestFrom(
        this.store.select(selectCartItems),
        this.store.select(selectCartCustomer),
        this.store.select(selectCartDiscount),
        this.store.select(selectCartPayments),
        this.store.select(selectOrderNote),
        this.store.select(selectCartSummary)
      ),
      exhaustMap(([_, items, customer, discount, payments, note, summary]) => {
        const orderData = {
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            discountType: item.discountType,
            total: item.total,
            notes: item.notes,
          })),
          customerId: customer?.id,
          discount: discount
            ? { type: discount.type, value: discount.value, code: discount.code }
            : null,
          payments,
          note,
          subtotal: summary.subtotal,
          taxTotal: summary.taxTotal,
          discountTotal: summary.discountTotal,
          grandTotal: summary.grandTotal,
        };

        return this.api
          .post<{ orderId: string; invoiceNumber: string }>(API_ENDPOINTS.SALES.POS, orderData)
          .pipe(
            map((response) =>
              CartActions.checkoutSuccess({
                orderId: response.orderId,
                invoiceNumber: response.invoiceNumber,
              })
            ),
            catchError((error) =>
              of(CartActions.checkoutFailure({ error: error.message || 'Checkout failed' }))
            )
          );
      })
    )
  );

  /**
   * Checkout Success Toast
   */
  checkoutSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartActions.checkoutSuccess),
        tap(({ invoiceNumber }) => {
          this.toastr.showSuccess(`Sale completed! Invoice: ${invoiceNumber}`);
        })
      ),
    { dispatch: false }
  );

  /**
   * Checkout Failure Toast
   */
  checkoutFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartActions.checkoutFailure),
        tap(({ error }) => {
          this.toastr.showError(error);
        })
      ),
    { dispatch: false }
  );

  /**
   * Add Item Toast
   */
  addItem$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CartActions.addItem),
        tap(({ product }) => {
          this.toastr.showSuccess(`${product.name} added to cart.`);
        })
      ),
    { dispatch: false }
  );
}
