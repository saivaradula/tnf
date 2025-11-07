import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemoDataSettingsComponent } from './demo-data-settings.component';

describe('DemoDataSettingsComponent', () => {
  let component: DemoDataSettingsComponent;
  let fixture: ComponentFixture<DemoDataSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DemoDataSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DemoDataSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
