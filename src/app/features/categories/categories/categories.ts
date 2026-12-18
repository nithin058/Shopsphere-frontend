
import { Component, OnInit, inject } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators
} from '@angular/forms';
import {
  HttpErrorResponse
} from '@angular/common/http';
import { finalize } from 'rxjs';

import { CategoryService } from '../category';
import { Category, CategoryRequest } from '../category.model';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './categories.html',
  styleUrl: './categories.scss'
})
export class CategoriesComponent implements OnInit {

  private readonly service = inject(CategoryService);
  private readonly fb = inject(FormBuilder);

  categories: Category[] = [];

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  editingId: number | null = null;

  categoryForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
    active: [true]
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  // GET: Load categories only when explicitly required.
  loadCategories(): void {

    // Prevent duplicate GET requests.
    if (this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.service.getAll()
      .pipe(
        finalize(() => {
          this.loading = false;
        })
      )
      .subscribe({
        next: (data) => {
          this.categories = data;
        },
        error: () => {
          this.errorMessage = 'Unable to load categories.';
        }
      });
  }

  // POST / PUT: Create or update a category.
 
submit(): void {

  if (this.categoryForm.invalid || this.saving) {
    this.categoryForm.markAllAsTouched();
    return;
  }

  this.saving = true;
  this.errorMessage = '';
  this.successMessage = '';

  const payload: CategoryRequest = {
    ...this.categoryForm.getRawValue(),
    name: this.categoryForm.controls.name.value.trim()
  };

  const isCreating = this.editingId === null;

  const request = isCreating
    ? this.service.create(payload)
    : this.service.update(this.editingId!, payload);

  request
    .pipe(
      finalize(() => {
        this.saving = false;
      })
    )
    .subscribe({

      next: (savedCategory) => {

        if (isCreating) {
          this.categories = [...this.categories, savedCategory]
            .sort((a, b) => a.name.localeCompare(b.name));

          this.successMessage = 'Category created successfully.';

        } else {
          this.categories = this.categories.map(category =>
            category.id === savedCategory.id
              ? savedCategory
              : category
          );

          this.successMessage = 'Category updated successfully.';
        }

        this.resetForm();
      },

      error: (error: HttpErrorResponse) => {
        this.errorMessage =
          error.error?.detail ??
          error.error?.message ??
          'Something went wrong. Please try again.';
      }
    });
}

  // No API request when editing a category.
  editCategory(category: Category): void {

    this.editingId = category.id;

    this.categoryForm.patchValue({
      name: category.name,
      description: category.description ?? '',
      active: category.active
    });

    this.successMessage = '';
    this.errorMessage = '';
  }

  // DELETE: Delete category and refresh the list.

deleteCategory(id: number): void {

  if (!window.confirm('Are you sure you want to delete this category?')) {
    return;
  }

  this.errorMessage = '';
  this.successMessage = '';

  this.service.delete(id).subscribe({

    next: () => {

      this.categories = this.categories.filter(
        category => category.id !== id
      );

      this.successMessage = 'Category deleted successfully.';

      if (this.editingId === id) {
        this.resetForm();
      }
    },

    error: (error: HttpErrorResponse) => {
      this.errorMessage =
        error.error?.detail ?? 'Unable to delete category.';
    }
  });
}

  // Local form operation only. No API request.
  resetForm(): void {

    this.editingId = null;

    this.categoryForm.reset({
      name: '',
      description: '',
      active: true
    });
  }

  get nameControl() {
    return this.categoryForm.controls.name;
  }
}
