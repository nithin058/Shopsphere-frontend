
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { InventoryService } from '../inventory';

import {
  Inventory,
  ProductOption,
  InventoryRequest,
  StockAdjustmentType
} from '../inventory.model';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventorys.html',
  styleUrl: './inventorys.scss'
})
export class InventoryComponent implements OnInit {

  private inventoryService = inject(InventoryService);

  products: ProductOption[] = [];
  selectedProductId: number | null = null;

  inventory: Inventory | null = null;

  availableQuantity = 0;
  lowStockThreshold = 5;

  adjustmentQuantity = 1;
  adjustmentType: StockAdjustmentType = 'INCREASE';

  loading = false;
  saving = false;
  inventoryNotFound = false;

  successMessage = '';
  errorMessage = '';

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {

    this.loading = true;
    this.errorMessage = '';

    this.inventoryService.getProducts().subscribe({

      next: (response) => {
        this.products = response.content;
        this.loading = false;
      },

      error: (error: HttpErrorResponse) => {
        this.errorMessage = 'Unable to load products.';
        this.loading = false;
        console.error(error);
      }

    });
  }

  onProductChange(productId: number | null): void {

    this.selectedProductId = productId;
    this.inventory = null;
    this.inventoryNotFound = false;
    this.successMessage = '';
    this.errorMessage = '';

    if (productId === null) {
      return;
    }

    this.loadInventory(productId);
  }

  loadInventory(productId: number): void {

    this.loading = true;

    this.inventoryService.getInventory(productId).subscribe({

      next: (response) => {

        this.inventory = response;

        this.availableQuantity = response.availableQuantity;
        this.lowStockThreshold = response.lowStockThreshold;

        this.inventoryNotFound = false;
        this.loading = false;
      },

      error: (error: HttpErrorResponse) => {

        this.loading = false;

        if (error.status === 404) {
          this.inventoryNotFound = true;
          this.errorMessage = 'Inventory is not initialized for this product.';
        } else {
          this.errorMessage = 'Unable to load inventory.';
        }

        console.error(error);
      }

    });
  }

  initializeInventory(): void {

    if (this.selectedProductId === null) {
      return;
    }

    this.saving = true;
    this.clearMessages();

    this.inventoryService.initializeInventory(
      this.selectedProductId,
      {
        availableQuantity: 0,
        lowStockThreshold: 5
      }
    ).subscribe({

      next: (response) => {

        this.setInventory(response);

        this.successMessage = 'Inventory initialized successfully.';
        this.saving = false;
      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage =
          error.status === 409
            ? 'Inventory already exists. Refresh the inventory.'
            : 'Unable to initialize inventory.';

        this.saving = false;
      }

    });
  }

  updateStock(): void {

    if (this.selectedProductId === null) {
      return;
    }

    if (
      !Number.isInteger(this.availableQuantity) ||
      this.availableQuantity < 0 ||
      !Number.isInteger(this.lowStockThreshold) ||
      this.lowStockThreshold < 0
    ) {
      this.errorMessage = 'Enter valid non-negative whole numbers.';
      return;
    }

    this.saving = true;
    this.clearMessages();

    const request = {
      availableQuantity: this.availableQuantity,
      lowStockThreshold: this.lowStockThreshold
    };

    this.inventoryService.updateInventory(
      this.selectedProductId,
      request
    ).subscribe({

      next: (response) => {

        this.setInventory(response);

        this.successMessage = 'Stock updated successfully.';
        this.saving = false;
      },

      error: (error) => {

        this.errorMessage = 'Unable to update stock.';
        this.saving = false;
        console.error(error);
      }

    });
  }

  adjustStock(): void {

    if (this.selectedProductId === null) {
      return;
    }

    if (
      !Number.isInteger(this.adjustmentQuantity) ||
      this.adjustmentQuantity <= 0
    ) {
      this.errorMessage = 'Adjustment quantity must be greater than zero.';
      return;
    }

    this.saving = true;
    this.clearMessages();

    this.inventoryService.adjustStock(
      this.selectedProductId,
      {
        quantity: this.adjustmentQuantity,
        type: this.adjustmentType
      }
    ).subscribe({

      next: (response) => {

        this.setInventory(response);

        this.successMessage = 'Stock adjustment completed.';
        this.saving = false;
      },

      error: (error: HttpErrorResponse) => {

        this.errorMessage =
          error.status === 409
            ? error.error?.detail || 'Insufficient stock.'
            : 'Unable to adjust stock.';

        this.saving = false;
        console.error(error);
      }

    });
  }

  private setInventory(response: Inventory): void {

    this.inventory = response;
    this.availableQuantity = response.availableQuantity;
    this.lowStockThreshold = response.lowStockThreshold;
    this.inventoryNotFound = false;
  }

  private clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
