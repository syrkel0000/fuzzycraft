import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewerHomePage } from './viewer-home.page';

describe('ViewerHomePage', () => {
  let component: ViewerHomePage;
  let fixture: ComponentFixture<ViewerHomePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewerHomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
