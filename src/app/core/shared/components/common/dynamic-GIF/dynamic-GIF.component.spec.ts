import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DynamicGIFComponent } from './dynamic-GIF.component';

describe('DynamicGIFComponent', () => {
  let component: DynamicGIFComponent;
  let fixture: ComponentFixture<DynamicGIFComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DynamicGIFComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DynamicGIFComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
