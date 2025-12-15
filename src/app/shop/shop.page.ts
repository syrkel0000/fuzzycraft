import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { ShopService } from '../services/shop.service';
import { addIcons } from 'ionicons';
import { search, chevronDown, openOutline } from 'ionicons/icons';

addIcons({ search, chevronDown, openOutline });

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './shop.page.html',
  styleUrls: ['./shop.page.scss'],
})
export class ShopPage implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];
  loading = false;
  searchQuery = '';
  selectedCategory = '';

  categories = ['supplies', 'tools', 'materials', 'other'];

  constructor(
    private shopService: ShopService,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.shopService.getProducts().subscribe({
      next: (data: any) => {
        this.products = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading products:', err);
        this.presentErrorToast('Failed to load products');
        this.loading = false;
      },
    });
  }

  applyFilters() {
    let filtered = this.products;

    if (this.searchQuery.trim()) {
      filtered = filtered.filter(
        (product) =>
          product.title
            .toLowerCase()
            .includes(this.searchQuery.toLowerCase()) ||
          product.description
            .toLowerCase()
            .includes(this.searchQuery.toLowerCase())
      );
    }

    if (this.selectedCategory) {
      filtered = filtered.filter((p) => p.category === this.selectedCategory);
    }

    this.filteredProducts = filtered;
  }

  onSearchChange() {
    this.applyFilters();
  }

  onCategoryChange() {
    this.applyFilters();
  }

  openShopee(product: any) {
    window.open(product.shopeeLink, '_blank');
  }

  shareProduct(product: any) {
    const link = `${window.location.origin}/shop/${product._id}`;
    navigator.clipboard.writeText(link);
    this.presentSuccessToast('Link copied!');
  }

  async presentSuccessToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom',
      color: 'success',
    });
    await toast.present();
  }

  async presentErrorToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom',
      color: 'danger',
    });
    await toast.present();
  }
}
