import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TemplatesSettingsComponent } from './templates-settings.component';

describe('TemplatesSettingsComponent', () => {
  let component: TemplatesSettingsComponent;
  let fixture: ComponentFixture<TemplatesSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TemplatesSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TemplatesSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
