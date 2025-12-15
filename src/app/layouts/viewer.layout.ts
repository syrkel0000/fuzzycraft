import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  AlertController,
} from '@ionic/angular/standalone';
import { Router, NavigationEnd } from '@angular/router';
import { RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';
import { addIcons } from 'ionicons';
import { home, images, bag, power } from 'ionicons/icons';
import { AuthService } from '../services/auth.service';

addIcons({ home, images, bag, power });

@Component({
  selector: 'app-viewer-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IonTabBar,
    IonTabButton,
    IonIcon,
    IonLabel,
    IonRouterOutlet,
  ],
  template: `
    <div class="layout-container">
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar class="bottom-tab-bar">
        <ion-tab-button
          *ngFor="let tab of tabs"
          [routerLink]="tab.route"
          [class.active]="isActiveTab(tab.route)"
          (click)="tab.action ? tab.action() : null"
          class="tab-button"
        >
          <ion-icon [name]="tab.icon" class="tab-icon"></ion-icon>
          <ion-label class="tab-label">{{ tab.label }}</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </div>
  `,
  styleUrls: ['viewer.layout.scss'],
})
export class ViewerLayoutComponent implements OnInit {
  currentRoute = '';

  tabs = [
    { label: 'Home', icon: 'home', route: '/home' },
    { label: 'Gallery', icon: 'images', route: '/photo-gallery' },
    { label: 'Shop', icon: 'bag', route: '/shop' },
    {
      label: 'Logout',
      icon: 'power',
      route: '',
      action: () => this.handleLogout(),
    },
  ];

  constructor(
    private router: Router,
    private authService: AuthService,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
      });
  }

  isActiveTab(route: string): boolean {
    if (!route) return false;
    return this.currentRoute.startsWith(route);
  }

  async handleLogout() {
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
            this.authService.logout();
            this.router.navigate(['/login']);
          },
        },
      ],
    });

    await alert.present();
  }
}
