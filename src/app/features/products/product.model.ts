export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE';

export interface Product {
  id: number;
  vendorId: number;
  vendorName: string;
  categoryId: number;
  categoryName: string;
  name: string;
  sku: string;
  description: string;
  price: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRequest {
  vendorId: number;
  categoryId: number;
  name: string;
  sku: string;
  description: string;
  price: number;
}

export interface ProductStatusRequest {
  status: ProductStatus;
}

export interface ProductPageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface ProductPage {
  content: Product[];
  page: ProductPageMetadata;
}


export interface ProductImage {
  id: number;
  productId: number;
  imageUrl: string;
  createdAt: string;
}


export interface ProductThumbnailResponse {
  productId: number;
  imageUrl: string;
}

