import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonicModule,
  AlertController,
  ToastController,
  ModalController,
} from '@ionic/angular';
import { Router } from '@angular/router';
import { TutorialService } from '../services/tutorial.service';
import { PhotoService } from '../services/photo.service';
import { ShopService } from '../services/shop.service';
import { AuthService } from '../services/auth.service';
import { addIcons } from 'ionicons';
import {
  home,
  document,
  images,
  power,
  add,
  pencil,
  trash,
  checkmark,
  close,
  eye,
  refresh,
  alertCircle,
  bag,
  image,
  search,
  funnel,
  ellipsisVertical,
} from 'ionicons/icons';
import { EditTutorialModalComponent } from './edit-tutorial-modal/edit-tutorial-modal.component';

addIcons({
  home,
  document,
  images,
  power,
  add,
  pencil,
  trash,
  checkmark,
  close,
  eye,
  refresh,
  alertCircle,
  bag,
  image,
  search,
  funnel,
  ellipsisVertical,
});

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './admin-dashboard.page.html',
  styleUrls: ['./admin-dashboard.page.scss'],
})
export class AdminDashboardPage implements OnInit {
  activeTab = 'dashboard';
  tutorials: any[] = [];
  pendingPhotos: any[] = [];
  approvedPhotos: any[] = [];
  products: any[] = [];
  loading = false;
  adminUser: any = null;
  refreshing = false;
  showAddForm = false;
  editingProduct: any = null;
  shopLoading = false;
  showFilters = false;

  formData = {
    title: '',
    description: '',
    price: '',
    shopeeLink: '',
    category: 'supplies',
    image: '',
    inStock: true,
  };

  categories = ['supplies', 'tools', 'materials', 'kits', 'other'];
  filterCategory = 'all';
  searchQuery = '';

  dashboardStats = {
    totalTutorials: 0,
    totalPhotos: 0,
    pendingApprovals: 0,
    approvedPhotos: 0,
  };

  constructor(
    private tutorialService: TutorialService,
    private photoService: PhotoService,
    private shopService: ShopService,
    private authService: AuthService,
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private modalController: ModalController
  ) {
    this.adminUser = this.authService.getCurrentUser();
  }

  ngOnInit() {
    this.loadDashboardData();
  }

  get filteredProducts() {
    return this.products.filter((product) => {
      const matchesCategory =
        this.filterCategory === 'all' ||
        product.category === this.filterCategory;
      const matchesSearch =
        product.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        product.description
          ?.toLowerCase()
          .includes(this.searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  setFilter(category: string) {
    this.filterCategory = category;
  }

  clearFilters() {
    this.filterCategory = 'all';
    this.searchQuery = '';
    this.showFilters = false;
  }

  loadDashboardData() {
    this.loading = true;
    this.loadTutorials();
    this.loadPhotos();
  }

  loadTutorials() {
    this.tutorialService.getAllTutorials().subscribe({
      next: (data: any) => {
        this.tutorials = data;
        this.dashboardStats.totalTutorials = data.length;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading tutorials:', err);
        this.presentErrorToast('Failed to load tutorials');
        this.loading = false;
      },
    });
  }

  loadPhotos() {
    this.photoService.getPendingPhotos().subscribe({
      next: (data: any) => {
        this.pendingPhotos = data;
        this.dashboardStats.pendingApprovals = data.length;
      },
      error: (err) => {
        console.error('Error loading pending photos:', err);
      },
    });

    this.photoService.getApprovedPhotos().subscribe({
      next: (data: any) => {
        this.approvedPhotos = data;
        this.dashboardStats.approvedPhotos = data.length;
        this.dashboardStats.totalPhotos =
          this.pendingPhotos.length + data.length;
      },
      error: (err) => {
        console.error('Error loading approved photos:', err);
      },
    });
  }

  loadProducts() {
    this.shopLoading = true;
    this.shopService.getProducts().subscribe({
      next: (data: any) => {
        this.products = data;
        this.shopLoading = false;
      },
      error: (err) => {
        console.error('Error loading products:', err);
        this.presentErrorToast('Failed to load products');
        this.shopLoading = false;
      },
    });
  }

  async doRefresh(event: any) {
    this.refreshing = true;
    this.loadDashboardData();
    setTimeout(() => {
      this.refreshing = false;
      event.target.complete();
      this.presentSuccessToast('Data refreshed');
    }, 1500);
  }

  addTutorial() {
    this.router.navigate(['/create-tutorial']);
  }

  onShopTabClick() {
    this.activeTab = 'shop';
    if (this.products.length === 0) {
      this.loadProducts();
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
      inStock: true,
    };
  }

  closeForm() {
    this.showAddForm = false;
    this.editingProduct = null;
    this.resetForm();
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
          error: () => {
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
        error: () => {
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
              error: () => {
                this.presentErrorToast('Failed to delete product');
              },
            });
          },
        },
      ],
    });

    await alert.present();
  }

  async editTutorial(tutorial: any) {
    const modal = await this.modalController.create({
      component: EditTutorialModalComponent,
      componentProps: {
        tutorial: tutorial,
      },
      breakpoints: [0, 0.5, 1],
      initialBreakpoint: 0.9,
      cssClass: 'edit-tutorial-modal',
    });

    await modal.present();

    const { data } = await modal.onDidDismiss();
    if (data && data.updated) {
      this.loadTutorials();
      this.presentSuccessToast('Tutorial updated successfully');
    }
  }

  async deleteTutorial(tutorial: any) {
    const alert = await this.alertController.create({
      header: 'Delete Tutorial',
      subHeader: tutorial.title,
      message:
        'Are you sure you want to delete this tutorial? This action cannot be undone.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.confirmDeleteTutorial(tutorial._id);
          },
        },
      ],
    });

    await alert.present();
  }

  confirmDeleteTutorial(id: string) {
    this.loading = true;
    this.tutorialService.deleteTutorial(id).subscribe({
      next: () => {
        this.loadTutorials();
        this.presentSuccessToast('Tutorial deleted successfully');
        this.loading = false;
      },
      error: (err) => {
        console.error('Error deleting tutorial:', err);
        this.presentErrorToast('Failed to delete tutorial');
        this.loading = false;
      },
    });
  }

  async approvePhoto(photo: any) {
    const alert = await this.alertController.create({
      header: 'Approve Photo',
      message: `Approve this photo from ${photo.uploadedBy.username}?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Approve',
          role: 'confirm',
          handler: () => {
            this.confirmApprovePhoto(photo._id);
          },
        },
      ],
    });

    await alert.present();
  }

  confirmApprovePhoto(id: string) {
    this.photoService.approvePhoto(id).subscribe({
      next: () => {
        this.loadPhotos();
        this.presentSuccessToast('Photo approved');
      },
      error: (err) => {
        console.error('Error approving photo:', err);
        this.presentErrorToast('Failed to approve photo');
      },
    });
  }

  async rejectPhoto(photo: any) {
    const alert = await this.alertController.create({
      header: 'Reject Photo',
      message: `Reject this photo from ${photo.uploadedBy.username}?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Reject',
          role: 'destructive',
          handler: () => {
            this.confirmRejectPhoto(photo._id);
          },
        },
      ],
    });

    await alert.present();
  }

  confirmRejectPhoto(id: string) {
    this.photoService.rejectPhoto(id).subscribe({
      next: () => {
        this.loadPhotos();
        this.presentSuccessToast('Photo rejected');
      },
      error: (err) => {
        console.error('Error rejecting photo:', err);
        this.presentErrorToast('Failed to reject photo');
      },
    });
  }

  async deletePhoto(photo: any) {
    const alert = await this.alertController.create({
      header: 'Delete Photo',
      message: `Are you sure you want to delete this photo from ${photo.uploadedBy.username}?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            this.confirmDeletePhoto(photo._id);
          },
        },
      ],
    });

    await alert.present();
  }

  confirmDeletePhoto(id: string) {
    this.photoService.deletePhoto(id).subscribe({
      next: () => {
        this.loadPhotos();
        this.presentSuccessToast('Photo deleted');
      },
      error: (err) => {
        console.error('Error deleting photo:', err);
        this.presentErrorToast('Failed to delete photo');
      },
    });
  }

  async viewPhoto(photo: any) {
    const alert = await this.alertController.create({
      header: photo.tutorial.title,
      subHeader: `By: ${photo.uploadedBy.username}`,
      message: photo.caption || 'No caption provided',
      cssClass: 'photo-view-alert',
      buttons: ['Close'],
    });

    await alert.present();
  }

  async logout() {
    const alert = await this.alertController.create({
      header: 'Logout',
      message: 'Are you sure you want to logout?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Logout',
          role: 'destructive',
          handler: () => {
            this.confirmLogout();
          },
        },
      ],
    });

    await alert.present();
  }

  confirmLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  async presentSuccessToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom',
      color: 'success',
      buttons: [
        {
          text: 'Close',
          role: 'cancel',
        },
      ],
    });
    await toast.present();
  }

  async presentErrorToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: 'danger',
      buttons: [
        {
          text: 'Close',
          role: 'cancel',
        },
      ],
    });
    await toast.present();
  }
}
