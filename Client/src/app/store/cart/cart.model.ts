import { Product } from '../products/products.model';

/**
 * Cart Item Interface
 */
export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number;
  discountType: 'percentage' | 'fixed';
  tax: number;
  subtotal: number;
  total: number;
  notes?: string;
}

/**
 * Cart Customer
 */
export interface CartCustomer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

/**
 * Payment Method
 */
export interface PaymentMethod {
  type: 'cash' | 'card' | 'mobile' | 'bank_transfer' | 'gift_card' | 'store_credit';
  amount: number;
  reference?: string;
}

/**
 * Cart Discount
 */
export interface CartDiscount {
  type: 'percentage' | 'fixed';
  value: number;
  code?: string;
  description?: string;
}

/**
 * Cart Summary
 */
export interface CartSummary {
  itemsCount: number;
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
  paidAmount: number;
  changeAmount: number;
  dueAmount: number;
}

/**
 * Order Status
 */
export type OrderStatus = 'draft' | 'pending' | 'completed' | 'cancelled' | 'refunded';

/**
 * Hold Order
 */
export interface HeldOrder {
  id: string;
  items: CartItem[];
  customer: CartCustomer | null;
  discount: CartDiscount | null;
  note: string;
  createdAt: string;
  summary: CartSummary;
}
