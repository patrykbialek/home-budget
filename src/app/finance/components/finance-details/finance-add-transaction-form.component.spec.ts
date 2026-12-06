import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { FinanceAddTransactionFormComponent } from './finance-add-transaction-form.component';
import { FinanceFormService } from '@home-budget/finance/services/finance-form.service';

describe('FinanceAddTransactionFormComponent', () => {
  let fixture: ComponentFixture<FinanceAddTransactionFormComponent>;
  let component: FinanceAddTransactionFormComponent;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<FinanceAddTransactionFormComponent>>;

  const monthTrees = {
    nov: {
      expense01: {
        label: 'Raty',
        order: 1,
        entries: {
          expense0101: { label: 'Zegarek', order: 1, total: 120, notes: 'Listopad zegarek' },
          expense0102: { label: 'Odkurzacz', order: 2, total: 300, notes: 'Listopad odkurzacz' },
        },
      },
      expense02: {
        label: 'Lokata',
        order: 2,
        total: 500,
        notes: 'Listopad lokata',
      },
    },
    dec: {
      expense01: {
        label: 'Raty',
        order: 1,
        entries: {
          expense0101: { label: 'Zegarek', order: 1, total: 200, notes: 'Grudzień zegarek' },
          expense0102: { label: 'Odkurzacz', order: 2, total: 450.5, notes: 'Grudzień odkurzacz' },
        },
      },
      expense02: {
        label: 'Lokata',
        order: 2,
        total: 1000,
        notes: 'Grudzień lokata',
      },
    },
  };

  beforeEach(async () => {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);
    const formService = new FinanceFormService();
    const form = formService.buildAddTransactionForm('dec');

    await TestBed.configureTestingModule({
      imports: [FinanceAddTransactionFormComponent, NoopAnimationsModule],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            contextPath: ['2026', 'Ekstra', 'Wydatki'],
            form,
            monthTrees,
            months: [
              { key: 'nov', value: 'Listopad' },
              { key: 'dec', value: 'Grudzień' },
            ],
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinanceAddTransactionFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders read-only context path with year, account and category', () => {
    const contextEl = fixture.nativeElement.querySelector('.c-finance-add-transaction-form__context');
    expect(contextEl?.textContent).toContain('2026');
    expect(contextEl?.textContent).toContain('Ekstra');
    expect(contextEl?.textContent).toContain('Wydatki');
  });

  it('builds cascading tree dropdowns sorted A-Z and pre-fills existing amount/notes when a leaf and month are chosen', () => {
    expect(component.categoryLevels.length).toBe(1);
    expect(component.categoryLevels[0].options.map((o) => o.label)).toEqual(['Lokata', 'Raty']);

    component.onCategoryChange(0, 'expense01');
    expect(component.categoryLevels.length).toBe(2);
    expect(component.categoryLevels[1].label).toBe('Raty');
    expect(component.categoryLevels[1].options.map((o) => o.label)).toEqual(['Odkurzacz', 'Zegarek']);
    expect(component.form.get('amount')?.disabled).toBeTrue();

    component.onCategoryChange(1, 'expense0102');
    expect(component.form.get('amount')?.enabled).toBeTrue();
    expect(component.form.get('amount')?.value).toBe(450.5);
    expect(component.form.get('notes')?.value).toBe('Grudzień odkurzacz');

    component.form.get('month')?.setValue('nov');
    component.onMonthChange();
    expect(component.form.get('amount')?.value).toBe(300);
    expect(component.form.get('notes')?.value).toBe('Listopad odkurzacz');

    component.onCategoryChange(0, 'expense02');
    expect(component.categoryLevels.length).toBe(1);
    expect(component.form.get('amount')?.value).toBe(500);
    expect(component.form.get('notes')?.value).toBe('Listopad lokata');
  });

  it('does not close dialog on save when form is invalid, and closes with form when valid leaf is edited', () => {
    component.save();
    expect(dialogRefSpy.close).not.toHaveBeenCalled();

    component.onCategoryChange(0, 'expense01');
    component.onCategoryChange(1, 'expense0102');
    component.form.patchValue({
      amount: 99.5,
      notes: 'Zaktualizowano',
    });

    component.save();
    expect(dialogRefSpy.close).toHaveBeenCalledWith({ form: component.form });
  });
});
