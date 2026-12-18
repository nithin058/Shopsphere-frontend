
export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED'
  | 'REFUNDED';

export type VendorOrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  orderItemId: number;
  productId: number;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface VendorOrder {
  vendorOrderId: number;
  vendorId: number;
  vendorName: string;
  subtotal: number;
  status: VendorOrderStatus;
  items: OrderItem[];
}

export interface Order {
  orderId: number;
  orderNumber: string;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  vendorOrders: VendorOrder[];
}


export interface OrderPage {
  content: Order[];

  page: {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
  };
}

