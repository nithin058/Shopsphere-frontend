
export interface Inventory {
  id: number;
  productId: number;
  availableQuantity: number;
  lowStockThreshold: number;
  lowStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryRequest {
  availableQuantity: number;
  lowStockThreshold: number;
}

export type StockAdjustmentType = 'INCREASE' | 'DECREASE';

export interface StockAdjustmentRequest {
  quantity: number;
  type: StockAdjustmentType;
}

export interface ProductOption {
  id: number;
  name: string;
  sku: string;
}

export interface ProductPage {
  content: ProductOption[];
  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}
