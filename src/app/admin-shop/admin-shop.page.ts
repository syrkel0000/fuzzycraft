import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { ShopService } from '../services/shop.service';
import { AuthService } from '../services/auth.service';
import { addIcons } from 'ionicons';
import { add, pencil, trash, close, image } from 'ionicons/icons';

addIcons({ add, pencil, trash, close, image });

@Component({
  selector: 'app-admin-shop',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './admin-shop.page.html',
  styleUrls: ['./admin-shop.page.scss'],
})
export class AdminShopPage implements OnInit {
  products: any[] = [];
  loading = false;
  adminUser: any = null;
  showAddForm = false;
  editingProduct: any = null;

  formData = {
    title: '',
    description: '',
    price: '',
    shopeeLink: '',
    category: 'supplies',
    image: '',
  };

  categories = ['supplies', 'tools', 'materials', 'other'];

  constructor(
    private shopService: ShopService,
    private authService: AuthService,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    this.adminUser = this.authService.getCurrentUser();
  }

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.shopService.getProducts().subscribe({
      next: (data: any) => {
        this.products = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading products:', err);
        this.presentErrorToast('Failed to load products');
        this.loading = false;
      },
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.formData.image = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  openAddForm() {
    this.showAddForm = true;
    this.editingProduct = null;
    this.resetForm();
  }

  openEditForm(product: any) {
    this.editingProduct = product;
    this.formData = { ...product };
    this.showAddForm = true;
  }

  resetForm() {
    this.formData = {
      title: '',
      description: '',
      price: '',
      shopeeLink: '',
      category: 'supplies',
      image: '',
    };
  }

  closeForm() {
    this.showAddForm = false;
    this.editingProduct = null;
    this.resetForm();
  }

  submitForm() {
    if (
      !this.formData.title ||
      !this.formData.price ||
      !this.formData.shopeeLink ||
      !this.formData.image
    ) {
      this.presentErrorToast('Please fill all required fields');
      return;
    }

    const token = this.authService.getToken();

    if (this.editingProduct) {
      this.shopService
        .updateProduct(this.editingProduct._id, this.formData, token!)
        .subscribe({
          next: () => {
            this.loadProducts();
            this.closeForm();
            this.presentSuccessToast('Product updated successfully');
          },
          error: (err) => {
            console.error('Error updating product:', err);
            this.presentErrorToast('Failed to update product');
          },
        });
    } else {
      this.shopService.createProduct(this.formData, token!).subscribe({
        next: () => {
          this.loadProducts();
          this.closeForm();
          this.presentSuccessToast('Product created successfully');
        },
        error: (err) => {
          console.error('Error creating product:', err);
          this.presentErrorToast('Failed to create product');
        },
      });
    }
  }

  async deleteProduct(product: any) {
    const alert = await this.alertController.create({
      header: 'Delete Product',
      message: `Are you sure you want to delete "${product.title}"?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            const token = this.authService.getToken();
            this.shopService.deleteProduct(product._id, token!).subscribe({
              next: () => {
                this.loadProducts();
                this.presentSuccessToast('Product deleted successfully');
              },
              error: (err) => {
                this.presentErrorToast('Failed to delete product');
              },
            });
          },
        },
      ],
    });

    await alert.present();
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
