
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import { OrderService } from '../order';
import { Order, OrderPage } from '../order.model';

import { finalize } from 'rxjs';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './orders.html',
  styleUrl: './orders.scss'
})
export class OrdersComponent implements OnInit {

  private orderService = inject(OrderService);
  private cdr = inject(ChangeDetectorRef);

  // Temporary customer ID until JWT integration.
  readonly userId = 1;

  orders: Order[] = [];

  currentPage = 0;
  pageSize = 10;

  totalPages = 0;
  totalElements = 0;

  expandedOrderId: number | null = null;

  loading = false;
  cancellingOrderId: number | null = null;

  successMessage = '';
  errorMessage = '';

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {

    console.log('loadOrders() called');

    this.loading = true;
    this.clearMessages();

    this.orderService.getOrderHistory(
      this.userId,
      this.currentPage,
      this.pageSize
    )
    .pipe(
      finalize(() => {

        this.loading = false;

        this.cdr.detectChanges();

        console.log('HTTP request completed');
        console.log('Final loading:', this.loading);
        console.log('Final orders count:', this.orders.length);

      })
    )
    .subscribe({

      next: (response: OrderPage) => {

        console.log('API SUCCESS:', response);

        this.orders = response.content ?? [];

        this.totalPages = response.page?.totalPages ?? 0;
        this.totalElements = response.page?.totalElements ?? 0;
        this.currentPage = response.page?.number ?? 0;

        this.cdr.detectChanges();

        console.log('Orders loaded:', this.orders);
      },

      error: (error: HttpErrorResponse) => {

        console.error('API ERROR:', error);

        this.showError(error);
      }

    });
  }

  toggleDetails(orderId: number): void {

    this.expandedOrderId =
      this.expandedOrderId === orderId
        ? null
        : orderId;
  }

  previousPage(): void {

    if (this.currentPage > 0) {
      this.currentPage--;
      this.expandedOrderId = null;
      this.loadOrders();
    }
  }

  nextPage(): void {

    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.expandedOrderId = null;
      this.loadOrders();
    }
  }

  cancelOrder(order: Order): void {

    if (order.orderStatus !== 'PENDING') {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.orderNumber}?`
    );

    if (!confirmed) {
      return;
    }

    this.clearMessages();
    this.cancellingOrderId = order.orderId;

    this.orderService.cancelOrder(
      order.orderId,
      this.userId
    ).subscribe({

      next: (response: Order) => {

        this.orders = this.orders.map(existingOrder =>
          existingOrder.orderId === response.orderId
            ? response
            : existingOrder
        );

        this.successMessage =
          `Order ${response.orderNumber} cancelled successfully.`;

        this.cancellingOrderId = null;
      },

      error: (error: HttpErrorResponse) => {

        this.showError(error);
        this.cancellingOrderId = null;
      }

    });
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }

  private showError(error: HttpErrorResponse): void {

    this.errorMessage =
      error.error?.detail ||
      error.error?.message ||
      error.message ||
      'Something went wrong while processing your request.';
  }
}
