import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecurringPage } from './recurring-page';

describe('RecurringPage', () => {
  let component: RecurringPage;
  let fixture: ComponentFixture<RecurringPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecurringPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RecurringPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
