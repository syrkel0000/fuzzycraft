import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { Router } from '@angular/router';
import { TutorialService } from '../services/tutorial.service';
import { AuthService } from '../services/auth.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { addIcons } from 'ionicons';
import {
  home,
  images,
  logOut,
  cloudUpload,
  search,
  filter,
  eye,
} from 'ionicons/icons';

addIcons({
  home,
  images,
  logOut,
  cloudUpload,
  search,
  filter,
  eye,
});

@Component({
  selector: 'app-viewer-home',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './viewer-home.page.html',
  styleUrls: ['./viewer-home.page.scss'],
})
export class ViewerHomePage implements OnInit {
  tutorials: any[] = [];
  filteredTutorials: any[] = [];
  loading = false;
  selectedSegment = 'tutorials';
  searchQuery = '';
  selectedDifficulty = 'all';
  currentUser: any = null;

  difficultyFilters = [
    { value: 'all', label: 'All Levels' },
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
  ];

  constructor(
    private tutorialService: TutorialService,
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController,
    private sanitizer: DomSanitizer
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit() {
    this.loadTutorials();
  }

  loadTutorials() {
    this.loading = true;
    this.tutorialService.getAllTutorials().subscribe({
      next: (data: any) => {
        this.tutorials = data.map((tutorial: any) => ({
          ...tutorial,
          displayImage: this.getTutorialImage(tutorial),
        }));
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading tutorials:', err);
        this.presentErrorToast('Failed to load tutorials');
        this.loading = false;
      },
    });
  }

  getTutorialImage(tutorial: any): string {
    console.log('Tutorial:', tutorial.title, 'URL:', tutorial.youtubeUrl);

    // Use custom thumbnail if provided
    if (tutorial.thumbnail && tutorial.thumbnail.trim() !== '') {
      console.log('Using custom thumbnail:', tutorial.thumbnail);
      return tutorial.thumbnail;
    }

    // Extract YouTube thumbnail from URL
    if (tutorial.youtubeUrl) {
      const videoId = this.extractYoutubeId(tutorial.youtubeUrl);
      if (videoId && videoId.trim() !== '') {
        // Try multiple quality options
        const urls = [
          `https://img.youtube.com/vi/${videoId}/sddefault.jpg`, // Standard quality
          `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`, // High quality
          `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`, // Medium quality
          `https://img.youtube.com/vi/${videoId}/default.jpg`, // Low quality
        ];

        console.log('YouTube video ID:', videoId);
        console.log('Thumbnail URL:', urls[0]);

        // Return the first one (sddefault) - most reliable
        return urls[0];
      }
    }

    // Fallback to placeholder
    console.log('Using placeholder');
    return 'assets/placeholder.png';
  }

  extractYoutubeId(url: string): string {
    if (!url) return '';

    let videoId = '';

    // Format: https://www.youtube.com/watch?v=VIDEO_ID
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0] || '';
    }
    // Format: https://youtu.be/VIDEO_ID
    else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    }
    // Format: https://www.youtube.com/embed/VIDEO_ID
    else if (url.includes('/embed/')) {
      videoId = url.split('/embed/')[1]?.split('?')[0] || '';
    }

    // Clean up any extra characters
    const cleaned = videoId.trim();
    console.log('Extracted video ID:', cleaned);
    return cleaned;
  }

  applyFilters() {
    this.filteredTutorials = this.tutorials.filter((tutorial) => {
      const matchesSearch =
        tutorial.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        tutorial.description
          .toLowerCase()
          .includes(this.searchQuery.toLowerCase());

      const matchesDifficulty =
        this.selectedDifficulty === 'all' ||
        tutorial.difficulty === this.selectedDifficulty;

      return matchesSearch && matchesDifficulty;
    });
  }

  onSearchChange() {
    this.applyFilters();
  }

  onDifficultyChange() {
    this.applyFilters();
  }

  viewTutorial(id: string) {
    this.router.navigate(['/tutorial-detail', id]);
  }

  uploadPhoto() {
    this.router.navigate(['/photo-upload']);
  }

  viewGallery() {
    this.router.navigate(['/photo-gallery']);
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
            this.authService.logout();
            this.router.navigate(['/login']);
          },
        },
      ],
    });

    await alert.present();
  }

  async presentToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 1500,
      position: 'bottom',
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
