import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { PhotoService } from '../services/photo.service';
import { FeedbackService } from '../services/feedback.service';
import { AuthService } from '../services/auth.service';
import { addIcons } from 'ionicons';
import {
  star,
  close,
  send,
  eye,
  images,
  chatbubbleOutline,
  search,
  chevronDown,
} from 'ionicons/icons';

addIcons({
  star,
  close,
  send,
  eye,
  images,
  chatbubbleOutline,
  search,
  chevronDown,
});

@Component({
  selector: 'app-photo-gallery',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './photo-gallery.page.html',
  styleUrls: ['./photo-gallery.page.scss'],
})
export class PhotoGalleryPage implements OnInit {
  photos: any[] = [];
  filteredPhotos: any[] = [];
  loading = false;
  selectedPhoto: any = null;
  feedbacks: any[] = [];
  feedbackComment = '';
  showFeedbackModal = false;
  currentUser: any = null;
  submitting = false;

  searchQuery = '';
  sortBy: 'recent' | 'popular' | 'trending' = 'recent';

  constructor(
    private photoService: PhotoService,
    private feedbackService: FeedbackService,
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit() {
    this.loadPhotos();
  }

  loadPhotos() {
    this.loading = true;
    this.photoService.getApprovedPhotos().subscribe({
      next: (data: any) => {
        this.photos = data.map((photo: any) => ({
          _id: photo._id,
          photoUrl: photo.photoUrl,
          caption: photo.caption || 'No caption',
          status: photo.status,
          createdAt: photo.createdAt,
          timestamp: new Date(photo.createdAt),
          uploadedBy: photo.uploadedBy || {
            _id: 'unknown',
            username: 'Anonymous',
          },
          tutorial: photo.tutorial || {
            _id: 'unknown',
            title: 'Craft Tutorial',
          },
        }));
        this.applyFiltersAndSort();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading photos:', err);
        this.presentErrorToast('Failed to load gallery');
        this.loading = false;
      },
    });
  }

  applyFiltersAndSort() {
    let filtered = this.photos;

    if (this.searchQuery.trim()) {
      filtered = filtered.filter(
        (photo) =>
          photo.caption
            .toLowerCase()
            .includes(this.searchQuery.toLowerCase()) ||
          photo.uploadedBy.username
            .toLowerCase()
            .includes(this.searchQuery.toLowerCase()) ||
          photo.tutorial.title
            .toLowerCase()
            .includes(this.searchQuery.toLowerCase())
      );
    }

    switch (this.sortBy) {
      case 'recent':
        filtered.sort((a, b) => b.timestamp - a.timestamp);
        break;
      case 'popular':
        filtered.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));
        break;
      case 'trending':
        filtered.sort((a, b) => {
          const aTrend =
            (b.likeCount || 0) / (Date.now() - a.timestamp.getTime());
          const bTrend =
            (b.likeCount || 0) / (Date.now() - b.timestamp.getTime());
          return aTrend - bTrend;
        });
        break;
    }

    this.filteredPhotos = filtered;
  }

  onSearchChange() {
    this.applyFiltersAndSort();
  }

  onSortChange() {
    this.applyFiltersAndSort();
  }

  selectPhoto(photo: any) {
    this.selectedPhoto = photo;
    this.feedbackComment = '';
    this.loadFeedbacks(photo._id);
    this.showFeedbackModal = true;
  }

  loadFeedbacks(photoId: string) {
    this.feedbackService.getFeedbackByPhoto(photoId).subscribe({
      next: (data: any) => {
        this.feedbacks = data.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },
      error: (err) => {
        console.error('Error loading feedbacks:', err);
        this.feedbacks = [];
      },
    });
  }

  submitFeedback() {
    if (!this.feedbackComment.trim()) {
      this.presentErrorToast('Please add a comment');
      return;
    }

    this.submitting = true;
    this.feedbackService
      .createFeedback({
        photoUpload: this.selectedPhoto._id,
        comment: this.feedbackComment.trim(),
      })
      .subscribe({
        next: () => {
          this.loadFeedbacks(this.selectedPhoto._id);
          this.feedbackComment = '';
          this.submitting = false;
          this.presentSuccessToast('Comment posted!');
        },
        error: (err) => {
          console.error('Feedback error:', err);
          this.submitting = false;
          this.presentErrorToast('Failed to post comment');
        },
      });
  }

  closeModal() {
    this.showFeedbackModal = false;
    this.selectedPhoto = null;
    this.feedbacks = [];
    this.feedbackComment = '';
    this.submitting = false;
  }

  getTimeAgo(date: Date | string): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return dateObj.toLocaleDateString();
  }

  goBack() {
    this.router.navigate(['/home']);
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 1500,
      position: 'bottom',
    });
    await toast.present();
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
