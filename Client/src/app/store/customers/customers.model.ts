/**
 * Customer Interface
 */
export interface Customer {
  id: string;
  code?: string;
  title?: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  mobileNumber: string;
  customerGroup?: string;
  dateOfBirth?: string;
  alternateMobileNumber?: string;
  landLineNumber?: string;
  nic?: string;
  email?: string;
  businessName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  suburb?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  taxNumber?: string;
  tinNumber?: string;
  payTerms?: string;
  rechargeAmount?: number;
  interestAmount?: number;
  customField1?: string;
  customField2?: string;
  avatar?: string;
  phone?: string;
  mobile?: string;
  address?: string;
  postalCode?: string;
  creditLimit?: number;
  currentBalance?: number;
  totalPurchases?: number;
  totalPaid?: number;
  totalDue?: number;
  loyaltyPoints?: number;
  status: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
  isSelected?: boolean;
}

/**
 * Customer Filters
 */
export interface CustomerFilters {
  search?: string;
  status?: 'active' | 'inactive';
  customerGroup?: string;
  hasBalance?: boolean;
  city?: string;
  country?: string;
}

/**
 * Customer Transaction
 */
export interface CustomerTransaction {
  id: string;
  customerId: string;
  type: 'sale' | 'payment' | 'refund' | 'credit';
  amount: number;
  reference?: string;
  description?: string;
  date: string;
}
