import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { FinanceBreadcrumbsDataComponent } from './finance-breadcrumbs-data.component';

describe('FinanceBreadcrumbsDataComponent', () => {
  let fixture: ComponentFixture<FinanceBreadcrumbsDataComponent>;
  let component: FinanceBreadcrumbsDataComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FinanceBreadcrumbsDataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FinanceBreadcrumbsDataComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('breadcrumbs', [
      { entry: 'extra', label: 'Ekstra', isCurrent: false },
      { entry: 'expense', label: 'Wydatki', isCurrent: true },
    ]);
    fixture.componentRef.setInput('isAddColumnButtonShown', true);
  });

  it('hides Edytuj transakcję button when isAddTransactionButtonShown is false', () => {
    fixture.componentRef.setInput('isAddTransactionButtonShown', false);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Dodaj kategorię');
    expect(text).not.toContain('Edytuj transakcję');
  });

  it('shows Edytuj transakcję button and emits addTransaction when clicked', () => {
    fixture.componentRef.setInput('isAddTransactionButtonShown', true);
    fixture.detectChanges();

    const emitSpy = spyOn(component.addTransaction, 'emit');
    const links = fixture.debugElement.queryAll(By.css('a.mat-green'));
    const addTransactionLink = links.find((el) => el.nativeElement.textContent.trim() === 'Edytuj transakcję');

    expect(addTransactionLink).toBeTruthy();
    addTransactionLink?.nativeElement.click();
    expect(emitSpy).toHaveBeenCalled();
  });
});
