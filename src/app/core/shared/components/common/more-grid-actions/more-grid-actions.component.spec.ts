import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoreGridActionsComponent } from './more-grid-actions.component';

describe('MoreGridActionsComponent', () => {
  let component: MoreGridActionsComponent;
  let fixture: ComponentFixture<MoreGridActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MoreGridActionsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MoreGridActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
