import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { NgClass } from '@angular/common';

import { BreadcrumbsItem } from '@home-budget/finance/models/finance-breadcrumbs.model';

@Component({
    selector: 'hb-finance-breadcrumbs-data',
    templateUrl: './finance-breadcrumbs-data.component.html',
    styleUrls: ['./finance-breadcrumbs-data.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [NgClass, MatIcon]
})
export class FinanceBreadcrumbsDataComponent {
  breadcrumbs = input.required<BreadcrumbsItem[]>();
  isAddColumnButtonShown = input.required<boolean>();
  isAddTransactionButtonShown = input(false);

  addColumn = output<void>();
  addTransaction = output<void>();
  goToDetails = output<BreadcrumbsItem>();
}
