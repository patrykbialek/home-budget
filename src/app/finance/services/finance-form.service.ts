import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { Injectable } from '@angular/core';

import { FinanceEntry } from '@home-budget/finance/models';

const NUMBER_REGEX = /^\d+([.,]\d{0,2})?$/;

@Injectable()
export class FinanceFormService {
  buildEditForm(financeEntry: FinanceEntry): FormGroup {
    return new FormGroup({
      entry: new FormControl(financeEntry.entry),
      hasEntries: new FormControl(financeEntry.hasEntries, [Validators.required]),
      isInTotal: new FormControl(financeEntry.isInTotal),
      label: new FormControl(financeEntry.label, [Validators.required]),
      month: new FormControl(financeEntry.month),
      notes: new FormControl(financeEntry.notes),
      order: new FormControl(financeEntry.order, [Validators.required]),
      path: new FormControl((financeEntry.path ?? '').replace('month', financeEntry.month ?? '')),
      total: new FormControl(financeEntry.total, [Validators.required, Validators.pattern(NUMBER_REGEX)]),
    });
  }

  buildAddColumnForm(): FormGroup {
    return new FormGroup({
      hasEntries: new FormControl(null),
      label: new FormControl(null, [Validators.required]),
      order: new FormControl(0, [Validators.required]),
    });
  }

  buildAddTransactionForm(defaultMonth: string): FormGroup {
    return new FormGroup({
      categoryPath: new FormArray([new FormControl<string | null>(null, [Validators.required])]),
      month: new FormControl(defaultMonth, [Validators.required]),
      amount: new FormControl({ value: null, disabled: true }, [
        Validators.required,
        Validators.min(0),
        Validators.pattern(NUMBER_REGEX),
      ]),
      notes: new FormControl({ value: null, disabled: true }),
    });
  }
}
