import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShowMoreAddedDataComponent } from './show-more-added-data.component';

describe('ShowMoreAddedDataComponent', () => {
  let component: ShowMoreAddedDataComponent;
  let fixture: ComponentFixture<ShowMoreAddedDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShowMoreAddedDataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ShowMoreAddedDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
