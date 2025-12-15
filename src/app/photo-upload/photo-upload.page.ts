import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonicModule,
  ToastController,
  AlertController,
  ActionSheetController,
} from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { PhotoService } from '../services/photo.service';
import { TutorialService } from '../services/tutorial.service';
import { AuthService } from '../services/auth.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { addIcons } from 'ionicons';
import {
  camera,
  image,
  trash,
  checkmarkCircle,
  alertCircle,
  arrowBack,
  chevronDown,
} from 'ionicons/icons';

addIcons({
  camera,
  image,
  trash,
  checkmarkCircle,
  alertCircle,
  arrowBack,
  chevronDown,
});

import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-photo-upload',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, RouterModule], // ← Add RouterModule
  templateUrl: './photo-upload.page.html',
  styleUrls: ['./photo-upload.page.scss'],
})
export class PhotoUploadPage implements OnInit {
  selectedTutorial = '';
  caption = '';
  photoUrl = '';
  photoFile: File | null = null;
  loading = false;
  uploading = false;
  error = '';
  success = false;
  formTouched = false;
  tutorials: any[] = [];
  uploadProgress = 0;
  cameraAvailable = false;

  constructor(
    private photoService: PhotoService,
    private tutorialService: TutorialService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private toastController: ToastController,
    private alertController: AlertController,
    private actionSheetController: ActionSheetController
  ) {}

  ngOnInit() {
    this.checkCameraAvailability();
    this.loadTutorials();
    const tutorialId = this.route.snapshot.queryParamMap.get('tutorialId');
    if (tutorialId) {
      this.selectedTutorial = tutorialId;
    }
  }

  async checkCameraAvailability() {
    try {
      const result = await Camera.requestPermissions();
      this.cameraAvailable = result.camera === 'granted';
    } catch (err) {
      this.cameraAvailable = false;
    }
  }

  loadTutorials() {
    this.loading = true;
    this.tutorialService.getAllTutorials().subscribe({
      next: (data: any) => {
        this.tutorials = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading tutorials:', err);
        this.presentErrorToast('Failed to load tutorials');
        this.loading = false;
      },
    });
  }

  async presentUploadOptions() {
    const buttons: any[] = [
      {
        text: 'Take Photo',
        icon: 'camera',
        handler: () => {
          this.openCamera();
        },
      },
      {
        text: 'Choose from Gallery',
        icon: 'image',
        handler: () => {
          this.openGallery();
        },
      },
      {
        text: 'Cancel',
        role: 'cancel',
      },
    ];

    const actionSheet = await this.actionSheetController.create({
      header: 'Choose Photo Source',
      buttons: buttons,
    });
    await actionSheet.present();
  }

  async openCamera() {
    try {
      if (!this.cameraAvailable) {
        this.presentErrorToast(
          'Camera permission denied. Please enable in settings.'
        );
        return;
      }

      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      if (image.dataUrl) {
        this.compressImage(image.dataUrl);
        this.presentToast('Photo captured');
      }
    } catch (err) {
      console.error('Camera error:', err);
      this.presentErrorToast('Failed to capture photo');
    }
  }

  async openGallery() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos,
      });

      if (image.dataUrl) {
        this.compressImage(image.dataUrl);
        this.presentToast('Photo selected');
      }
    } catch (err) {
      console.error('Gallery error:', err);
      this.presentErrorToast('Failed to select photo');
    }
  }

  compressImage(imageData: string) {
    const canvas = document.createElement('canvas');
    const img = new Image();
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      const maxWidth = 1920;
      const maxHeight = 1440;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        this.photoUrl = canvas.toDataURL('image/jpeg', 0.8);
      }
    };
    img.onerror = () => {
      this.presentErrorToast('Failed to process image');
    };
    img.src = imageData;
  }

  removePhoto() {
    this.photoUrl = '';
    this.photoFile = null;
    this.error = '';
    this.presentToast('Photo removed');
  }

  validateForm(): boolean {
    if (!this.selectedTutorial) {
      this.error = 'Please select a tutorial';
      return false;
    }

    if (!this.photoUrl) {
      this.error = 'Please upload a photo';
      return false;
    }

    if (this.caption.trim().length === 0) {
      this.error = 'Please add a caption';
      return false;
    }

    if (this.caption.trim().length < 10) {
      this.error = 'Caption must be at least 10 characters';
      return false;
    }

    return true;
  }

  submit() {
    this.formTouched = true;
    this.error = '';

    if (!this.validateForm()) {
      this.presentErrorToast(this.error);
      return;
    }

    this.uploading = true;
    this.uploadProgress = 0;

    const photoData = {
      tutorial: this.selectedTutorial,
      photoUrl: this.photoUrl,
      caption: this.caption.trim(),
    };

    this.photoService.uploadPhoto(photoData).subscribe({
      next: () => {
        this.success = true;
        this.uploading = false;
        this.uploadProgress = 100;
        this.presentSuccessToast('Photo uploaded successfully!');

        setTimeout(() => {
          this.router.navigate(['/home']);
        }, 2500);
      },
      error: (err) => {
        console.error('Upload error:', err);
        this.error = err.error?.message || 'Upload failed. Please try again.';
        this.uploading = false;
        this.uploadProgress = 0;
        this.presentErrorToast(this.error);
      },
    });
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
      message,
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
