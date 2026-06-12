export interface StockTransferProduct {
  id?: string;
  productSku: string;
  productName: string;
  batchLot: string;
  uom: string;
  qty: number;
  cost: number;
  price: number;
  priceGroup?: string;
}

export interface StockTransfer {
  id: string;
  transferType: 'outgoing' | 'incoming';
  transferFromBranch: string;
  transferFromWarehouse: string;
  transferToBranch: string;
  transferToWarehouse: string;
  reason: string;
  products: StockTransferProduct[];
  totalCost: number;
  totalPrice: number;
  noOfProducts: number;
  quantityTransferred: number;
  refNumber: string;
  date: string;
  status: 'draft' | 'saved' | 'dispatch' | 'accepted';
  createdAt?: string;
  updatedAt?: string;
  isSelected?: boolean;
}

export interface StockTransferFilters {
  search?: string;
  status?: string;
  fromBranch?: string;
  toBranch?: string;
}
