import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PhotoUploadPage } from './photo-upload.page';

describe('PhotoUploadPage', () => {
  let component: PhotoUploadPage;
  let fixture: ComponentFixture<PhotoUploadPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PhotoUploadPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
