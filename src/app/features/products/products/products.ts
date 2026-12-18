
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  forkJoin,
  finalize
} from 'rxjs';

import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { ProductService } from '../product';

import {
  Product,
  ProductRequest,
  ProductStatus,
  ProductPage,
  ProductImage,
  ProductThumbnailResponse
} from '../product.model';

import { VendorService } from '../../vendors/vendor';
import { CategoryService } from '../../categories/category';

interface VendorOption {
  id: number;
  businessName: string;
}

interface CategoryOption {
  id: number;
  name: string;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.scss'
})
export class ProductsComponent implements OnInit, OnDestroy {

  productImageUrls: Record<number, string | null> = {};

  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private vendorService = inject(VendorService);
  private categoryService = inject(CategoryService);

  products: Product[] = [];

  vendors: VendorOption[] = [];
  categories: CategoryOption[] = [];

  loading = false;
  saving = false;

  editingId: number | null = null;

  // Server-side pagination
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;

  // Server-side search and sorting
  search = '';
  sortBy = 'createdAt';
  direction = 'desc';

  // Server-side filters
  selectedVendorId: number | null = null;
  selectedCategoryId: number | null = null;
  selectedStatus = '';

  // Search debounce
  private searchSubject = new Subject<string>();

  errorMessage = '';
  successMessage = '';

  // Product image management
  imageManagerProductId: number | null = null;
  imageManagerProductName = '';

  productImages: ProductImage[] = [];

  selectedImageFile: File | null = null;
  imagePreviewUrl: string | null = null;

  imageLoading = false;
  imageUploading = false;
  deletingImageId: number | null = null;

  imageError = '';
  imageSuccess = '';

  private imageFileInput: HTMLInputElement | null = null;

  private readonly MAX_IMAGE_SIZE = 5 * 1024 * 1024;

  private readonly ALLOWED_IMAGE_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  // Product form
  productForm = this.fb.nonNullable.group({
    vendorId: [0, [Validators.required, Validators.min(1)]],
    categoryId: [0, [Validators.required, Validators.min(1)]],
    name: ['', [Validators.required, Validators.maxLength(150)]],
    sku: ['', [Validators.required, Validators.maxLength(50)]],
    description: ['', Validators.maxLength(1000)],
    price: [0, [Validators.required, Validators.min(0.01)]]
  });

  ngOnInit(): void {

    this.loadInitialData();
    this.loadProducts();

    this.searchSubject.pipe(
      debounceTime(400),
      distinctUntilChanged()
    ).subscribe(() => {

      this.currentPage = 0;
      this.loadProducts();

    });

  }

  ngOnDestroy(): void {
    this.clearImagePreview();
    this.searchSubject.complete();
  }

  // Load vendors and categories
  loadInitialData(): void {

    this.loading = true;
    this.errorMessage = '';

    forkJoin({
      vendors: this.vendorService.getAll(),
      categories: this.categoryService.getAll()
    })
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (data) => {

          this.vendors = data.vendors
            .filter((vendor: any) => vendor.status === 'ACTIVE')
            .map((vendor: any) => ({
              id: vendor.id,
              businessName: vendor.businessName
            }));

          this.categories = data.categories
            .filter((category: any) => category.active)
            .map((category: any) => ({
              id: category.id,
              name: category.name
            }));

        },
        error: (error) => {
          this.errorMessage =
            error.error?.detail || 'Unable to load product data.';
        }
      });

  }

  // Load products using backend pagination, sorting and filters
  loadProducts(): void {

    this.loading = true;
    this.errorMessage = '';

    this.productService.getAll(
      this.currentPage,
      this.pageSize,
      this.sortBy,
      this.direction,
      this.search,
      this.selectedVendorId ?? undefined,
      this.selectedCategoryId ?? undefined,
      this.selectedStatus || undefined
    )
      .pipe(finalize(() => this.loading = false))
      .subscribe({
      next: (response: ProductPage) => {

  this.products = response.content;

  // Read pagination information from nested page object
  this.totalPages = response.page.totalPages;
  this.totalElements = response.page.totalElements;
  this.currentPage = response.page.number;

  console.log('Current page:', this.currentPage);
  console.log('Total pages:', this.totalPages);
  console.log('Total products:', this.totalElements);

  this.loadProductThumbnails(this.products);
},
        error: (error) => {
          this.errorMessage =
            error.error?.detail || 'Unable to load products.';
        }
      });

  }

  // Search products
  onSearchChange(value: string): void {
    this.search = value;
    this.searchSubject.next(value);
  }

  // Apply filters
  onFilterChange(): void {
    this.currentPage = 0;
    this.loadProducts();
  }

  // Apply sorting
  onSortChange(): void {
    this.currentPage = 0;
    this.loadProducts();
  }

  // Navigate to a page
goToPage(page: number): void {

  console.log('----- PAGINATION DEBUG -----');
  console.log('currentPage:', this.currentPage);
  console.log('currentPage type:', typeof this.currentPage);
  console.log('Calculated page:', page);
  console.log('totalPages:', this.totalPages);

  if (!Number.isInteger(this.currentPage)) {
    console.error('currentPage is invalid:', this.currentPage);
    return;
  }

  if (!Number.isInteger(page)) {
    console.error('Calculated page is invalid:', page);
    return;
  }

  if (page < 0 || page >= this.totalPages) {
    return;
  }

  this.currentPage = page;
  this.loadProducts();
}

  // Change page size
  changePageSize(size: number): void {
    this.pageSize = size;
    this.currentPage = 0;
    this.loadProducts();
  }

  // Create or update product
  submit(): void {

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const request: ProductRequest =
      this.productForm.getRawValue();

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const operation = this.editingId === null
      ? this.productService.create(request)
      : this.productService.update(this.editingId, request);

    operation
      .pipe(finalize(() => this.saving = false))
      .subscribe({
        next: () => {

          this.successMessage = this.editingId === null
            ? 'Product created successfully.'
            : 'Product updated successfully.';

          this.resetForm();
          this.loadProducts();

        },
        error: (error) => {
          this.errorMessage =
            error.error?.detail || 'Unable to save product.';
        }
      });

  }

  // Edit product
  edit(product: Product): void {

    this.editingId = product.id;

    this.productForm.patchValue({
      vendorId: product.vendorId,
      categoryId: product.categoryId,
      name: product.name,
      sku: product.sku,
      description: product.description ?? '',
      price: product.price
    });

    this.successMessage = '';
    this.errorMessage = '';

  }

  // Update product status
  changeStatus(
    product: Product,
    status: ProductStatus
  ): void {

    this.errorMessage = '';

    this.productService.updateStatus(product.id, { status })
      .subscribe({
        next: () => {
          this.successMessage = 'Product status updated.';
          this.loadProducts();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.detail || 'Unable to update product status.';
        }
      });

  }

  // Delete product
  deleteProduct(product: Product): void {

    if (!confirm(`Delete product "${product.name}"?`)) {
      return;
    }

    this.errorMessage = '';

    this.productService.delete(product.id).subscribe({
      next: () => {

        if (this.editingId === product.id) {
          this.resetForm();
        }

        if (this.imageManagerProductId === product.id) {
          this.closeImageManager();
        }

        this.successMessage = 'Product deleted successfully.';
        this.loadProducts();

      },
      error: (error) => {
        this.errorMessage =
          error.error?.detail || 'Unable to delete product.';
      }
    });

  }

  // Open or close image manager
  openImageManager(product: Product): void {

    if (this.imageManagerProductId === product.id) {
      this.closeImageManager();
      return;
    }

    this.clearImagePreview();

    this.imageManagerProductId = product.id;
    this.imageManagerProductName = product.name;

    this.productImages = [];
    this.imageError = '';
    this.imageSuccess = '';

    this.loadProductImages(product.id);

  }

  // Retrieve product gallery
  loadProductImages(productId: number): void {

    this.imageLoading = true;
    this.imageError = '';

    this.productService.getProductImages(productId)
      .pipe(finalize(() => this.imageLoading = false))
      .subscribe({
        next: (images) => {
          this.productImages = images;
        },
        error: (error) => {
          this.imageError =
            error.error?.detail || 'Unable to load product images.';
        }
      });

  }

  // Select and preview one image
  onImageSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    // Remember the native file input
    this.imageFileInput = input;

    const file = input.files?.[0];

    this.clearImagePreview();

    this.imageError = '';
    this.imageSuccess = '';

    if (!file) {
      return;
    }

    if (!this.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      this.imageError = 'Only JPEG, PNG and WebP images are allowed.';
      return;
    }

    if (file.size > this.MAX_IMAGE_SIZE) {
      this.imageError = 'Image size must not exceed 5 MB.';
      return;
    }

    this.selectedImageFile = file;
    this.imagePreviewUrl = URL.createObjectURL(file);

  }

  // Upload selected image
  uploadSelectedImage(): void {

    if (
      this.imageManagerProductId === null ||
      this.selectedImageFile === null
    ) {
      this.imageError = 'Please select an image first.';
      return;
    }

    this.imageUploading = true;
    this.imageError = '';
    this.imageSuccess = '';

    const productId = this.imageManagerProductId;

    this.productService.uploadProductImage(
      productId,
      this.selectedImageFile
    )
      .pipe(finalize(() => this.imageUploading = false))
      .subscribe({
        next: () => {

          this.imageSuccess = 'Image uploaded successfully.';

          this.clearImagePreview();

          this.loadProductImages(productId);

        },
        error: (error) => {
          this.imageError =
            error.error?.detail || 'Unable to upload image.';
        }
      });

  }

  // Delete one gallery image
  deleteProductImage(image: ProductImage): void {

    if (this.imageManagerProductId === null) {
      return;
    }

    if (!confirm('Are you sure you want to delete this image?')) {
      return;
    }

    const productId = this.imageManagerProductId;

    this.deletingImageId = image.id;
    this.imageError = '';
    this.imageSuccess = '';

    this.productService.deleteProductImage(
      productId,
      image.id
    )
      .pipe(finalize(() => this.deletingImageId = null))
      .subscribe({
        next: () => {

          this.imageSuccess = 'Image deleted successfully.';

          this.loadProductImages(productId);

        },
        error: (error) => {
          this.imageError =
            error.error?.detail || 'Unable to delete image.';
        }
      });

  }

  // Clear selected image and preview URL
  clearImagePreview(): void {

    if (this.imagePreviewUrl) {
      URL.revokeObjectURL(this.imagePreviewUrl);
    }

    this.imagePreviewUrl = null;
    this.selectedImageFile = null;

    // Reset the input so the same file can be selected again
    if (this.imageFileInput) {
      this.imageFileInput.value = '';
    }

  }

  // Close image manager
  closeImageManager(): void {

    this.clearImagePreview();

    this.imageManagerProductId = null;
    this.imageManagerProductName = '';

    this.productImages = [];
    this.imageError = '';
    this.imageSuccess = '';

  }

  // Reset product form
  resetForm(): void {

    this.editingId = null;

    this.productForm.reset({
      vendorId: 0,
      categoryId: 0,
      name: '',
      sku: '',
      description: '',
      price: 0
    });

  }

  
  // Load thumbnails for all products using one batch request
  loadProductThumbnails(products: Product[]): void {

    // Clear previous page thumbnails
    this.productImageUrls = {};

    // No products means no API request is necessary
    if (products.length === 0) {
      return;
    }

    // Extract product IDs from current page
    const productIds = products.map(product => product.id);

    // Make one HTTP request for all thumbnails
    this.productService.getProductThumbnails(productIds)
      .subscribe({

        next: (thumbnails: ProductThumbnailResponse[]) => {

          const imageMap: Record<number, string | null> = {};

          // Initially mark every product as having no image
          products.forEach(product => {
            imageMap[product.id] = null;
          });

          // Fill in the available thumbnail URLs
          thumbnails.forEach(thumbnail => {
            imageMap[thumbnail.productId] = thumbnail.imageUrl;
          });

          // Update Angular component state
          this.productImageUrls = imageMap;

        },

        error: (error) => {

          console.error('Unable to load product thumbnails', error);

          // Products remain visible with No Image fallback
          this.productImageUrls = {};

          products.forEach(product => {
            this.productImageUrls[product.id] = null;
          });

        }

      });

  }


}
