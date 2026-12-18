
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Inventory,
  InventoryRequest,
  StockAdjustmentRequest,
  ProductPage
} from './inventory.model';

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {

  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/inventory`;
  private productUrl = `${environment.apiUrl}/products`;

  // Load products for the inventory selector
  getProducts(): Observable<ProductPage> {

    const params = new HttpParams()
      .set('page', 0)
      .set('size', 100)
      .set('sortBy', 'name')
      .set('direction', 'asc');

    return this.http.get<ProductPage>(
      this.productUrl,
      { params }
    );
  }

  // Get inventory by product ID
  getInventory(productId: number): Observable<Inventory> {

    return this.http.get<Inventory>(
      `${this.apiUrl}/products/${productId}`
    );
  }

  // Initialize inventory for older products
  initializeInventory(
    productId: number,
    request: InventoryRequest
  ): Observable<Inventory> {

    return this.http.post<Inventory>(
      `${this.apiUrl}/products/${productId}`,
      request
    );
  }

  // Set exact stock quantity
  updateInventory(
    productId: number,
    request: InventoryRequest
  ): Observable<Inventory> {

    return this.http.put<Inventory>(
      `${this.apiUrl}/products/${productId}/stock`,
      request
    );
  }

  // Increase or decrease stock
  adjustStock(
    productId: number,
    request: StockAdjustmentRequest
  ): Observable<Inventory> {

    return this.http.patch<Inventory>(
      `${this.apiUrl}/products/${productId}/stock`,
      request
    );
  }
}
