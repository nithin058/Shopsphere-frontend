
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Product,
  ProductPage,
  ProductRequest,
  ProductStatusRequest,
  ProductImage,
  ProductThumbnailResponse
} from './product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/products`;

  // Server-side pagination, searching, filtering and sorting
  getAll(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'createdAt',
    direction: string = 'desc',
    search: string = '',
    vendorId?: number,
    categoryId?: number,
    status?: string
  ): Observable<ProductPage> {

    let params = new HttpParams()
      .set('page', page)
      .set('size', size)
      .set('sortBy', sortBy)
      .set('direction', direction);

    if (search.trim()) {
      params = params.set('search', search.trim());
    }

    if (vendorId != null) {
      params = params.set('vendorId', vendorId);
    }

    if (categoryId != null) {
      params = params.set('categoryId', categoryId);
    }

    if (status) {
      params = params.set('status', status);
    }

    return this.http.get<ProductPage>(
      this.apiUrl,
      { params }
    );
  }

  // Get product by ID
  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  // Create product
  create(data: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, data);
  }

  // Update product
  update(id: number, data: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, data);
  }

  // Update product status
  updateStatus(
    id: number,
    data: ProductStatusRequest
  ): Observable<Product> {
    return this.http.patch<Product>(
      `${this.apiUrl}/${id}/status`,
      data
    );
  }

  // Delete product
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Upload one product image
  uploadProductImage(
    productId: number,
    file: File
  ): Observable<ProductImage> {

    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<ProductImage>(
      `${this.apiUrl}/${productId}/images`,
      formData
    );
  }

  // Get all images belonging to a product
  getProductImages(
    productId: number
  ): Observable<ProductImage[]> {

    return this.http.get<ProductImage[]>(
      `${this.apiUrl}/${productId}/images`
    );
  }

  // Delete one product image
  deleteProductImage(
    productId: number,
    imageId: number
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/${productId}/images/${imageId}`
    );
  }

  
  // Get thumbnails for multiple products in one request
  getProductThumbnails(
    productIds: number[]
  ): Observable<ProductThumbnailResponse[]> {

    const params = new HttpParams()
      .set('productIds', productIds.join(','));

    return this.http.get<ProductThumbnailResponse[]>(
      `${this.apiUrl}/thumbnails`,
      { params }
    );
  }


}
