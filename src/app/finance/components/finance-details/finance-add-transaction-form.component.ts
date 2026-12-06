import { CdkScrollable } from '@angular/cdk/scrolling';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { MatError, MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';

import { DataLabel, RawFinanceTreeNode, TransactionCategoryOption } from '@home-budget/finance/models';
import { getCategoryOptionsAtPath, getNodeAtPath, isLeafNode } from '@home-budget/finance/services/finance-details-former.utils';

interface FinanceAddTransactionDialogData {
  contextPath: string[];
  form: FormGroup;
  monthTrees: Record<string, Record<string, RawFinanceTreeNode>>;
  months: DataLabel[];
}

interface CategoryLevel {
  label: string;
  options: TransactionCategoryOption[];
}

@Component({
  selector: 'hb-finance-add-transaction-form',
  templateUrl: './finance-add-transaction-form.component.html',
  styleUrls: ['./finance-add-transaction-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatDialogTitle,
    MatIcon,
    ReactiveFormsModule,
    CdkScrollable,
    MatDialogContent,
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    MatInput,
    MatSuffix,
    MatError,
    MatDialogActions,
    MatButton,
    MatDialogClose,
  ],
})
export class FinanceAddTransactionFormComponent implements OnInit {
  readonly dialogRef = inject(MatDialogRef<FinanceAddTransactionFormComponent>);
  readonly data = inject<FinanceAddTransactionDialogData>(MAT_DIALOG_DATA);

  readonly contextPath = this.data.contextPath;
  readonly form = this.data.form;
  readonly monthTrees = this.data.monthTrees;
  readonly months = this.data.months;

  categoryLevels: CategoryLevel[] = [];

  get categoryPathArray() {
    return this.form.get('categoryPath') as FormArray<FormControl<string | null>>;
  }

  ngOnInit(): void {
    const rootOptions = getCategoryOptionsAtPath(this.currentMonthTree, []);
    this.categoryLevels = [{ label: 'Kategoria', options: rootOptions }];

    if (rootOptions.length === 1) {
      this.categoryPathArray.at(0).setValue(rootOptions[0].key, { emitEvent: false });
      this.onCategoryChange(0, rootOptions[0].key);
    }
  }

  onCategoryChange(levelIndex: number, key: string): void {
    this.categoryLevels = this.categoryLevels.slice(0, levelIndex + 1);
    while (this.categoryPathArray.length > levelIndex + 1) {
      this.categoryPathArray.removeAt(this.categoryPathArray.length - 1);
    }

    this.categoryPathArray.at(levelIndex).setValue(key, { emitEvent: false });
    const selectedKeys = this.getSelectedKeys();
    const childOptions = getCategoryOptionsAtPath(this.currentMonthTree, selectedKeys);

    if (childOptions.length > 0) {
      const parentLabel = this.categoryLevels[levelIndex]?.options.find((option) => option.key === key)?.label ?? 'Podkategoria';
      this.categoryLevels = [...this.categoryLevels, { label: parentLabel, options: childOptions }];
      this.categoryPathArray.push(new FormControl<string | null>(null, [Validators.required]));
      this.disableLeafFields();

      if (childOptions.length === 1) {
        this.categoryPathArray.at(levelIndex + 1).setValue(childOptions[0].key, { emitEvent: false });
        this.onCategoryChange(levelIndex + 1, childOptions[0].key);
      }
      return;
    }

    this.syncLeafFields(selectedKeys);
  }

  onMonthChange(): void {
    const selectedKeys = this.getSelectedKeys();
    if (selectedKeys.length > 0 && selectedKeys.length === this.categoryLevels.length) {
      this.syncLeafFields(selectedKeys);
    }
  }

  save(): void {
    if (this.form.invalid || this.form.get('amount')?.disabled) {
      return;
    }
    this.dialogRef.close({ form: this.form });
  }

  private get currentMonthTree() {
    const selectedMonth = String(this.form.get('month')?.value ?? '');
    return this.monthTrees[selectedMonth] ?? Object.values(this.monthTrees)[0];
  }

  private getSelectedKeys(): string[] {
    return this.categoryPathArray.value.filter((value): value is string => Boolean(value));
  }

  private syncLeafFields(selectedKeys: string[]): void {
    const node = getNodeAtPath(this.currentMonthTree, selectedKeys);
    if (!node || !isLeafNode(node)) {
      this.disableLeafFields();
      return;
    }

    this.form.get('amount')?.enable({ emitEvent: false });
    this.form.get('notes')?.enable({ emitEvent: false });
    this.form.patchValue(
      {
        amount: node.total ?? 0,
        notes: node.notes ?? '',
      },
      { emitEvent: false },
    );
    this.form.get('amount')?.updateValueAndValidity();
  }

  private disableLeafFields(): void {
    this.form.patchValue({ amount: null, notes: null }, { emitEvent: false });
    this.form.get('amount')?.disable({ emitEvent: false });
    this.form.get('notes')?.disable({ emitEvent: false });
  }
}
