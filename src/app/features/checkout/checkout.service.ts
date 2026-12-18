import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  CheckoutRequest,
  CheckoutResponse
} from './checkout.model';

@Injectable({
  providedIn: 'root'
})
export class CheckoutService {

  private http = inject(HttpClient);

  private apiUrl = environment.apiUrl;

  checkout(
    userId: number,
    request: CheckoutRequest,
    idempotencyKey: string
  ): Observable<CheckoutResponse> {

    const headers = new HttpHeaders({
      'Idempotency-Key': idempotencyKey
    });

    return this.http.post<CheckoutResponse>(
      `${this.apiUrl}/checkout/${userId}`,
      request,
      { headers }
    );
  }
}