import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BasicInfoSettingsComponent } from './basic-info-settings.component';

describe('BasicInfoSettingsComponent', () => {
  let component: BasicInfoSettingsComponent;
  let fixture: ComponentFixture<BasicInfoSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BasicInfoSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BasicInfoSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
