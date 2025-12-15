import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateTutorialPage } from './create-tutorial.page';

describe('CreateTutorialPage', () => {
  let component: CreateTutorialPage;
  let fixture: ComponentFixture<CreateTutorialPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateTutorialPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
