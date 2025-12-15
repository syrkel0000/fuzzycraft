import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { TutorialService } from '../services/tutorial.service';
import { PhotoService } from '../services/photo.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { addIcons } from 'ionicons';
import {
  time,
  cloudUpload,
  star,
  arrowBack,
  refresh,
  share,
  alertCircle,
  checkmarkCircle,
  play,
} from 'ionicons/icons';

addIcons({
  time,
  cloudUpload,
  star,
  arrowBack,
  refresh,
  share,
  alertCircle,
  checkmarkCircle,
  play,
});

@Component({
  selector: 'app-tutorial-detail',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './tutorial-detail.page.html',
  styleUrls: ['./tutorial-detail.page.scss'],
})
export class TutorialDetailPage implements OnInit {
  tutorial: any = null;
  loading = false;
  refreshing = false;
  userPhotos: any[] = [];
  filteredPhotos: any[] = [];
  error = '';
  videoUrl: SafeResourceUrl = '';
  videoLoading = false;

  constructor(
    private route: ActivatedRoute,
    private tutorialService: TutorialService,
    private photoService: PhotoService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadTutorialData(id);
    }
  }

  loadTutorialData(id: string) {
    this.loading = true;
    this.error = '';

    this.tutorialService.getTutorialById(id).subscribe({
      next: (data: any) => {
        this.tutorial = data;
        this.videoUrl = this.getSafeYoutubeUrl(data.youtubeUrl);
        this.loadUserPhotos(id);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading tutorial:', err);
        this.error = 'Failed to load tutorial. Please try again.';
        this.loading = false;
        this.presentErrorToast('Failed to load tutorial');
      },
    });
  }

  loadUserPhotos(tutorialId: string) {
    this.photoService.getApprovedPhotos().subscribe({
      next: (data: any) => {
        this.userPhotos = data.filter(
          (p: any) => p.tutorial._id === tutorialId
        );
        this.filteredPhotos = this.userPhotos;
      },
      error: (err) => {
        console.error('Error loading photos:', err);
      },
    });
  }

  getSafeYoutubeUrl(url: string): SafeResourceUrl {
    if (!url) return this.sanitizer.bypassSecurityTrustResourceUrl('');

    let videoId = '';

    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0] || '';
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    } else if (url.includes('/embed/')) {
      videoId = url.split('/embed/')[1]?.split('?')[0] || '';
    } else {
      videoId = url;
    }

    const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&autoplay=0&controls=1`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
  }

  async doRefresh(event: any) {
    this.refreshing = true;
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadTutorialData(id);
    }
    setTimeout(() => {
      this.refreshing = false;
      event.target.complete();
      this.presentSuccessToast('Refreshed');
    }, 1500);
  }

  async uploadPhoto() {
    if (!this.tutorial) return;

    const alert = await this.alertController.create({
      header: 'Share Your Creation',
      message: `Upload your version of "${this.tutorial.title}"`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'Continue',
          handler: () => {
            this.router.navigate(['/photo-upload'], {
              queryParams: { tutorialId: this.tutorial._id },
            });
          },
        },
      ],
    });

    await alert.present();
  }

  async shareTutorial() {
    if (!this.tutorial) return;

    const message = `Check out this amazing craft tutorial: ${this.tutorial.title}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Fuzzy Craft - ' + this.tutorial.title,
          text: message,
          url: window.location.href,
        });
        this.presentSuccessToast('Shared successfully!');
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback for browsers that don't support share API
      this.copyToClipboard(window.location.href);
      this.presentInfoToast('Link copied to clipboard!');
    }
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).catch((err) => {
      console.error('Failed to copy:', err);
    });
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  async presentSuccessToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom',
      color: 'success',
    });
    await toast.present();
  }

  async presentErrorToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'bottom',
      color: 'danger',
    });
    await toast.present();
  }

  async presentInfoToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2000,
      position: 'bottom',
      color: 'primary',
    });
    await toast.present();
  }
}
