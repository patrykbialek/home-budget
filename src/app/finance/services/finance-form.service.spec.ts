import { TestBed } from '@angular/core/testing';
import { FormArray } from '@angular/forms';

import { FinanceFormService } from './finance-form.service';

describe('FinanceFormService', () => {
  let service: FinanceFormService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FinanceFormService],
    });
    service = TestBed.inject(FinanceFormService);
  });

  describe('buildAddTransactionForm', () => {
    it('initializes categoryPath with one required control, defaults month, and disables amount/notes until leaf selection', () => {
      const form = service.buildAddTransactionForm('dec');
      const categoryPath = form.get('categoryPath') as FormArray;

      expect(categoryPath.length).toBe(1);
      expect(categoryPath.at(0).value).toBeNull();
      expect(form.get('month')?.value).toBe('dec');
      expect(form.get('amount')?.disabled).toBeTrue();
      expect(form.get('notes')?.disabled).toBeTrue();
      expect(form.invalid).toBeTrue();
    });

    it('validates amount as non-negative number with up to 2 decimal places when enabled', () => {
      const form = service.buildAddTransactionForm('dec');
      const categoryPath = form.get('categoryPath') as FormArray;
      categoryPath.at(0).setValue('expense01');
      form.get('amount')?.enable();

      form.get('amount')?.setValue(-5);
      expect(form.get('amount')?.invalid).toBeTrue();

      form.get('amount')?.setValue(123.456);
      expect(form.get('amount')?.invalid).toBeTrue();

      form.get('amount')?.setValue(0);
      expect(form.valid).toBeTrue();

      form.get('amount')?.setValue(123.45);
      expect(form.valid).toBeTrue();
    });
  });
});
