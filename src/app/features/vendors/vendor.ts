
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  Vendor,
  VendorRequest,
  VendorStatusRequest
} from './vendor.model';

@Injectable({
  providedIn: 'root'
})
export class VendorService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/vendors`;

  getAll(): Observable<Vendor[]> {
    return this.http.get<Vendor[]>(this.apiUrl);
  }

  getById(id: number): Observable<Vendor> {
    return this.http.get<Vendor>(`${this.apiUrl}/${id}`);
  }

  create(data: VendorRequest): Observable<Vendor> {
    return this.http.post<Vendor>(this.apiUrl, data);
  }

  update(id: number, data: VendorRequest): Observable<Vendor> {
    return this.http.put<Vendor>(`${this.apiUrl}/${id}`, data);
  }

  updateStatus(
    id: number,
    data: VendorStatusRequest
  ): Observable<Vendor> {
    return this.http.patch<Vendor>(
      `${this.apiUrl}/${id}/status`,
      data
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
