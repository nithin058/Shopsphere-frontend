
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Cart,
  AddToCartRequest,
  UpdateCartItemRequest,
  ProductPage
} from './cart.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  getProducts(): Observable<ProductPage> {

    return this.http.get<ProductPage>(
      `${this.apiUrl}/products`,
      {
        params: {
          page: 0,
          size: 100,
          sortBy: 'name',
          direction: 'asc',
          status: 'ACTIVE'
        }
      }
    );
  }

  getCart(userId: number): Observable<Cart> {

    return this.http.get<Cart>(
      `${this.apiUrl}/users/${userId}/cart`
    );
  }

  addToCart(
    userId: number,
    request: AddToCartRequest
  ): Observable<Cart> {

    return this.http.post<Cart>(
      `${this.apiUrl}/users/${userId}/cart/items`,
      request
    );
  }

  updateCartItem(
    userId: number,
    itemId: number,
    request: UpdateCartItemRequest
  ): Observable<Cart> {

    return this.http.put<Cart>(
      `${this.apiUrl}/users/${userId}/cart/items/${itemId}`,
      request
    );
  }

  removeCartItem(
    userId: number,
    itemId: number
  ): Observable<Cart> {

    return this.http.delete<Cart>(
      `${this.apiUrl}/users/${userId}/cart/items/${itemId}`
    );
  }

  clearCart(userId: number): Observable<void> {

    return this.http.delete<void>(
      `${this.apiUrl}/users/${userId}/cart`
    );
  }
}
