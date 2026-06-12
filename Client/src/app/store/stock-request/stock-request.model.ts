export interface StockRequestProduct {
  id?: string;
  productSku: string;
  productName: string;
  batchLot: string;
  uom: string;
  requestedQty: number;
  approvedQty?: number;
  cost: number;
  price: number;
  priceGroup?: string;
}

export interface StockRequest {
  id: string;
  requestType: 'stock-request' | 'incoming-request';
  requestFromBranch: string;
  requestFromWarehouse: string;
  requestToBranch: string;
  requestToWarehouse: string;
  reason: string;
  products: StockRequestProduct[];
  totalCost: number;
  totalPrice: number;
  noOfProducts: number;
  totalRequestedQty: number;
  totalApprovedQty?: number;
  refNumber: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected' | 'partially-approved' | 'completed';
  requestedBy?: string;
  approvedBy?: string;
  approvalDate?: string;
  rejectionReason?: string;
  createdAt?: string;
  updatedAt?: string;
  isSelected?: boolean;
}

export interface StockRequestFilters {
  search?: string;
  status?: string;
  fromBranch?: string;
  toBranch?: string;
  requestType?: string;
}
