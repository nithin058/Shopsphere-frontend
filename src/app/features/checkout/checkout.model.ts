export interface CheckoutRequest {
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode: string;
}

export interface CheckoutResponse {
  orderId: number;
  orderNumber: string;
  subtotal: number;
  shippingFee: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  vendorOrders: VendorOrder[];
}

export interface VendorOrder {
  vendorOrderId: number;
  vendorId: number;
  vendorName: string;
  subtotal: number;
  status: string;
  items: OrderItem[];
}

export interface OrderItem {
  orderItemId: number;
  productId: number;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}