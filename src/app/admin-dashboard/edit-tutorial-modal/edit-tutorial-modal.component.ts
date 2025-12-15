import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { TutorialService } from '../../services/tutorial.service';
import { addIcons } from 'ionicons';
import { close, trash } from 'ionicons/icons';

addIcons({ close, trash });

@Component({
  selector: 'app-edit-tutorial-modal',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './edit-tutorial-modal.component.html',
  styleUrls: ['./edit-tutorial-modal.component.scss'],
})
export class EditTutorialModalComponent implements OnInit {
  @Input() tutorial: any;

  formData: any = {};
  loading = false;
  error = '';

  constructor(
    private modalController: ModalController,
    private tutorialService: TutorialService
  ) {}

  ngOnInit() {
    if (this.tutorial) {
      this.formData = {
        title: this.tutorial.title,
        description: this.tutorial.description,
        difficulty: this.tutorial.difficulty,
        estimatedTime: this.tutorial.estimatedTime,
        materials: [...this.tutorial.materials],
      };
    }
  }

  addMaterial() {
    this.formData.materials.push({ name: '', quantity: '' });
  }

  removeMaterial(index: number) {
    this.formData.materials.splice(index, 1);
  }

  async submit() {
    if (!this.formData.title) {
      this.error = 'Title is required';
      return;
    }

    this.loading = true;
    this.tutorialService
      .updateTutorial(this.tutorial._id, {
        title: this.formData.title,
        description: this.formData.description,
        difficulty: this.formData.difficulty,
        estimatedTime: this.formData.estimatedTime,
        materials: this.formData.materials.filter((m: any) => m.name),
      })
      .subscribe({
        next: () => {
          this.loading = false;
          this.dismiss({ updated: true });
        },
        error: (err) => {
          console.error('Update error:', err);
          this.error = err.error?.message || 'Failed to update tutorial';
          this.loading = false;
        },
      });
  }

  dismiss(data?: any) {
    this.modalController.dismiss(data);
  }
}
