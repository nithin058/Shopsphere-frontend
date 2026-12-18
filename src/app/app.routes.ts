
import { Routes } from '@angular/router';

import { CategoriesComponent } from './features/categories/categories/categories';
import { VendorsComponent } from './features/vendors/vendors/vendors';
import { ProductsComponent } from './features/products/products/products';
import { InventoryComponent } from './features/inventory/inventorys/inventorys';
import { CartComponent } from './features/cart/carts/carts';
import { OrdersComponent } from './features/orders/orders/orders';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'categories',
    pathMatch: 'full'
  },
  {
    path: 'categories',
    component: CategoriesComponent
  },
  {
    path: 'vendors',
    component: VendorsComponent
  },
  {
    path: 'products',
    component: ProductsComponent
  },
  {
    path: "inventory",
    component: InventoryComponent
  },
  {
    path: 'cart',
    component: CartComponent
  },
  {
    path: 'orders',
    component: OrdersComponent
  },
  {
    path:'checkout',
  component: CartComponent 
 }
  ,{
    path: '**',
    redirectTo: 'categories'
  }
];
