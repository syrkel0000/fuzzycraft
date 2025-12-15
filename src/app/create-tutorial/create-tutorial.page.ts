import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { Router } from '@angular/router';
import { TutorialService } from '../services/tutorial.service';
import { addIcons } from 'ionicons';
import {
  arrowBack,
  add,
  trash,
  checkmarkCircle,
  alertCircle,
} from 'ionicons/icons';

addIcons({ arrowBack, add, trash, checkmarkCircle, alertCircle });

@Component({
  selector: 'app-create-tutorial',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './create-tutorial.page.html',
  styleUrls: ['./create-tutorial.page.scss'],
})
export class CreateTutorialPage implements OnInit {
  title = '';
  description = '';
  youtubeUrl = '';
  difficulty = 'easy';
  estimatedTime = '';
  materials: any[] = [{ name: '', quantity: '' }];
  loading = false;
  saving = false;
  error = '';
  success = false;
  formTouched = false;
  youtubePreview = '';

  constructor(
    private tutorialService: TutorialService,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController
  ) {}

  ngOnInit() {}

  onYoutubeUrlChange() {
    if (this.youtubeUrl) {
      const videoId = this.extractYoutubeId(this.youtubeUrl);
      if (videoId) {
        this.youtubePreview = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
      }
    }
  }

  extractYoutubeId(url: string): string {
    if (!url) return '';

    let videoId = '';

    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1]?.split('&')[0] || '';
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    } else if (url.includes('/embed/')) {
      videoId = url.split('/embed/')[1]?.split('?')[0] || '';
    }

    return videoId.trim();
  }

  addMaterial() {
    if (this.materials.length < 20) {
      this.materials.push({ name: '', quantity: '' });
    } else {
      this.presentErrorToast('Maximum 20 materials allowed');
    }
  }

  removeMaterial(index: number) {
    this.materials.splice(index, 1);
  }

  validateForm(): boolean {
    if (!this.title || this.title.trim().length < 3) {
      this.error = 'Title must be at least 3 characters';
      return false;
    }

    if (!this.youtubeUrl || this.youtubeUrl.trim().length === 0) {
      this.error = 'YouTube URL is required';
      return false;
    }

    if (!this.isValidYoutubeUrl(this.youtubeUrl)) {
      this.error = 'Please enter a valid YouTube URL';
      return false;
    }

    const validMaterials = this.materials.filter(
      (m) => m.name && m.name.trim()
    );
    if (validMaterials.length === 0) {
      this.error = 'Add at least one material';
      return false;
    }

    return true;
  }

  isValidYoutubeUrl(url: string): boolean {
    const youtubeRegex =
      /^(https?:\/\/)?(www\.)?(youtube|youtu|youtube-nocookie)\.(com|be)\/\S+/;
    return youtubeRegex.test(url);
  }

  async submit() {
    this.formTouched = true;
    this.error = '';

    if (!this.validateForm()) {
      await this.presentErrorToast(this.error);
      return;
    }

    this.saving = true;

    const videoId = this.extractYoutubeId(this.youtubeUrl);

    const tutorialData = {
      title: this.title.trim(),
      description: this.description.trim(),
      youtubeUrl: this.youtubeUrl.trim(),
      difficulty: this.difficulty,
      estimatedTime: this.estimatedTime.trim(),
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`, // Auto-generated
      materials: this.materials
        .filter((m) => m.name && m.name.trim())
        .map((m) => ({
          name: m.name.trim(),
          quantity: m.quantity.trim(),
        })),
    };

    this.tutorialService.createTutorial(tutorialData).subscribe({
      next: async () => {
        this.success = true;
        this.saving = false;
        await this.presentSuccessToast('Tutorial created successfully!');
        setTimeout(() => {
          this.router.navigate(['/admin']);
        }, 2000);
      },
      error: async (err) => {
        console.error('Create tutorial error:', err);
        this.error = err.error?.message || 'Failed to create tutorial';
        this.saving = false;
        await this.presentErrorToast(this.error);
      },
    });
  }

  async goBack() {
    if (
      this.title ||
      this.description ||
      this.youtubeUrl ||
      this.materials.some((m) => m.name)
    ) {
      const alert = await this.alertController.create({
        header: 'Discard Changes?',
        message: 'Are you sure you want to leave? Your changes will be lost.',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
          },
          {
            text: 'Discard',
            role: 'destructive',
            handler: () => {
              this.router.navigate(['/admin']);
            },
          },
        ],
      });
      await alert.present();
    } else {
      this.router.navigate(['/admin']);
    }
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

  get materialsCount(): number {
    return this.materials.filter((m) => m.name && m.name.trim()).length;
  }
}
