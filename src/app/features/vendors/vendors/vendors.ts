
import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { VendorService } from '../vendor';
import {
  Vendor,
  VendorRequest,
  VendorStatus
} from '../vendor.model';

@Component({
  selector: 'app-vendors',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './vendors.html',
  styleUrl: './vendors.scss'
})
export class VendorsComponent implements OnInit {

  private readonly service = inject(VendorService);
  private readonly fb = inject(FormBuilder);

  vendors: Vendor[] = [];

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  editingId: number | null = null;

  vendorForm = this.fb.nonNullable.group({
    businessName: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [
      Validators.required,
      Validators.pattern(/^\+?[0-9]{10,15}$/)
    ]],
    description: ['', Validators.maxLength(500)]
  });

  ngOnInit(): void {
    this.loadVendors();
  }

  loadVendors(): void {
    if (this.loading) return;

    this.loading = true;
    this.errorMessage = '';

    this.service.getAll()
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: data => this.vendors = data,
        error: () => this.errorMessage = 'Unable to load vendors.'
      });
  }

  submit(): void {
    if (this.vendorForm.invalid || this.saving) {
      this.vendorForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const payload: VendorRequest = {
      ...this.vendorForm.getRawValue(),
      businessName: this.vendorForm.controls.businessName.value.trim(),
      email: this.vendorForm.controls.email.value.trim().toLowerCase(),
      phone: this.vendorForm.controls.phone.value.trim()
    };

    const isCreating = this.editingId === null;

    const request = isCreating
      ? this.service.create(payload)
      : this.service.update(this.editingId!, payload);

    request.pipe(
      finalize(() => this.saving = false)
    ).subscribe({
      next: saved => {
        if (isCreating) {
          this.vendors = [...this.vendors, saved]
            .sort((a, b) => a.businessName.localeCompare(b.businessName));
        } else {
          this.vendors = this.vendors.map(v =>
            v.id === saved.id ? saved : v
          );
        }

        this.successMessage = isCreating
          ? 'Vendor created successfully.'
          : 'Vendor updated successfully.';

        this.resetForm();
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage =
          error.error?.detail ??
          error.error?.message ??
          'Unable to save vendor.';
      }
    });
  }

  editVendor(vendor: Vendor): void {
    this.editingId = vendor.id;

    this.vendorForm.patchValue({
      businessName: vendor.businessName,
      email: vendor.email,
      phone: vendor.phone,
      description: vendor.description ?? ''
    });

    this.errorMessage = '';
    this.successMessage = '';
  }

  changeStatus(vendor: Vendor, status: VendorStatus): void {
    if (vendor.status === status) return;

    this.service.updateStatus(vendor.id, { status }).subscribe({
      next: updated => {
        this.vendors = this.vendors.map(v =>
          v.id === updated.id ? updated : v
        );
        this.successMessage = 'Vendor status updated.';
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage =
          error.error?.detail ?? 'Unable to update vendor status.';
      }
    });
  }

  deleteVendor(id: number): void {
    if (!window.confirm('Are you sure you want to delete this vendor?')) {
      return;
    }

    this.service.delete(id).subscribe({
      next: () => {
        this.vendors = this.vendors.filter(v => v.id !== id);

        if (this.editingId === id) {
          this.resetForm();
        }

        this.successMessage = 'Vendor deleted successfully.';
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage =
          error.error?.detail ?? 'Unable to delete vendor.';
      }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.vendorForm.reset({
      businessName: '',
      email: '',
      phone: '',
      description: ''
    });
  }
}
