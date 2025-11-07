import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportDetailsSettingsComponent } from './import-details-settings.component';

describe('ImportDetailsSettingsComponent', () => {
  let component: ImportDetailsSettingsComponent;
  let fixture: ComponentFixture<ImportDetailsSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ImportDetailsSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportDetailsSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
