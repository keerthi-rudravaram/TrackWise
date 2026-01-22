import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProgessBar } from './progess-bar';

describe('ProgessBar', () => {
  let component: ProgessBar;
  let fixture: ComponentFixture<ProgessBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProgessBar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProgessBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
