
export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Cart {
  cartId: number;
  userId: number;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  createdAt: string;
}

export interface AddToCartRequest {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface ProductOption {
  id: number;
  name: string;
  sku: string;
  price: number;
  status: string;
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
