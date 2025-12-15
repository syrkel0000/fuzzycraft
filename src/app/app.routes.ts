import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./admin-dashboard/admin-dashboard.page').then(
        (m) => m.AdminDashboardPage
      ),
  },
  {
    path: 'create-tutorial',
    loadComponent: () =>
      import('./create-tutorial/create-tutorial.page').then(
        (m) => m.CreateTutorialPage
      ),
  },
  {
    path: '',
    loadComponent: () =>
      import('./layouts/viewer.layout').then((m) => m.ViewerLayoutComponent),
    children: [
      {
        path: 'home',
        loadComponent: () =>
          import('./viewer-home/viewer-home.page').then(
            (m) => m.ViewerHomePage
          ),
      },
      {
        path: 'tutorial-detail/:id',
        loadComponent: () =>
          import('./tutorial-detail/tutorial-detail.page').then(
            (m) => m.TutorialDetailPage
          ),
      },
      {
        path: 'photo-upload',
        loadComponent: () =>
          import('./photo-upload/photo-upload.page').then(
            (m) => m.PhotoUploadPage
          ),
      },
      {
        path: 'photo-gallery',
        loadComponent: () =>
          import('./photo-gallery/photo-gallery.page').then(
            (m) => m.PhotoGalleryPage
          ),
      },
      {
        path: 'shop',
        loadComponent: () => import('./shop/shop.page').then((m) => m.ShopPage),
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: 'admin-shop',
    loadComponent: () =>
      import('./admin-shop/admin-shop.page').then((m) => m.AdminShopPage),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];
