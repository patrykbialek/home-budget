import { FormArray, FormControl } from '@angular/forms';
import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

import { BehaviorSubject, of, throwError } from 'rxjs';

import { CoreService } from '@home-budget/core/core.service';
import { FINANCE_FEATURE_CONFIG } from '@home-budget/finance/finance-feature.config';
import { FinanceAddTransactionFormComponent } from '../components';
import { FinanceBreadcrumbsService } from './finance-breadcrumbs.service';
import { FinanceFormService } from './finance-form.service';
import { FinanceHttpService } from './finance-http.service';
import { FinanceService } from './finance.service';
import { FinanceWriteService } from './finance-write.service';

describe('FinanceService', () => {
  let service: FinanceService;
  let dialogSpy: jasmine.SpyObj<MatDialog>;
  let writeServiceSpy: jasmine.SpyObj<FinanceWriteService>;
  let snackBarSpy: jasmine.SpyObj<MatSnackBar>;
  let httpServiceSpy: jasmine.SpyObj<FinanceHttpService>;

  beforeEach(() => {
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
    writeServiceSpy = jasmine.createSpyObj('FinanceWriteService', ['updateEntry', 'deleteEntry', 'addColumn']);
    snackBarSpy = jasmine.createSpyObj('MatSnackBar', ['open']);
    httpServiceSpy = jasmine.createSpyObj('FinanceHttpService', ['readData']);
    httpServiceSpy.readData.and.returnValue(of([
      {
        key: 'dec',
        order: 12,
        label: 'Grudzień',
        entries: {
          extra: {
            label: 'Ekstra',
            path: '',
            entries: {
              expense: {
                isInTotal: true,
                label: 'Wydatki',
                notes: '',
                path: '',
                total: 1048.24,
                entries: {
                  expense01: {
                    isInTotal: true,
                    label: 'Raty',
                    notes: '',
                    order: 1,
                    path: '',
                    total: 1048.24,
                    entries: {
                      expense0101: { isInTotal: true, label: 'Zegarek', notes: '', order: 1, path: '', total: 200 },
                      expense0102: { isInTotal: true, label: 'Odkurzacz', notes: 'Rata 1', order: 2, path: '', total: 848.24 },
                    },
                  },
                  expense02: {
                    isInTotal: true,
                    label: 'Lokata',
                    notes: 'Oszczędności',
                    order: 2,
                    path: '',
                    total: 500,
                  },
                },
              },
            },
          },
        },
      } as never,
    ]));

    TestBed.configureTestingModule({
      providers: [
        FinanceService,
        FinanceFormService,
        FinanceBreadcrumbsService,
        { provide: FINANCE_FEATURE_CONFIG, useValue: { collection: 'wallet', i18nPrefix: 'PLAN' } },
        { provide: CoreService, useValue: { year: '2026', year$: new BehaviorSubject('2026').asObservable() } },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: FinanceWriteService, useValue: writeServiceSpy },
        { provide: FinanceHttpService, useValue: httpServiceSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) },
      ],
    });

    service = TestBed.inject(FinanceService);
    const breadcrumbsService = TestBed.inject(FinanceBreadcrumbsService);
    breadcrumbsService.breadcrumbs = [
      { entry: 'extra', label: 'Ekstra', hasEntries: true, isCurrent: false },
    ];
    service.dataLabels = {
      ...service.dataLabels,
      expense: 'Wydatki',
    };
    service.goToDetails({
      entry: 'expense',
      hasEntries: true,
      path: '2026/entries/month/entries/extra/entries',
    });
  });

  it('allows adding/editing transactions as soon as main category has columns', () => {
    expect(service.canAddTransaction).toBeTrue();
  });

  it('opens dialog with tree data and edits existing nested leaf transaction', () => {
    const formService = TestBed.inject(FinanceFormService);
    const form = formService.buildAddTransactionForm('dec');
    const categoryPath = form.get('categoryPath') as FormArray;
    categoryPath.push(new FormControl('expense0102'));
    form.get('amount')?.enable();
    form.get('notes')?.enable();
    form.patchValue({
      categoryPath: ['expense01', 'expense0102'],
      month: 'dec',
      amount: 950.5,
      notes: 'Rata 2',
    });

    const dialogRefStub = {
      afterClosed: () => of({ form }),
    } as MatDialogRef<FinanceAddTransactionFormComponent>;
    dialogSpy.open.and.returnValue(dialogRefStub);
    writeServiceSpy.updateEntry.and.returnValue(of(void 0));

    service.addTransaction();

    expect(dialogSpy.open).toHaveBeenCalledWith(
      FinanceAddTransactionFormComponent,
      jasmine.objectContaining({
        data: jasmine.objectContaining({
          contextPath: ['2026', 'Ekstra', 'Wydatki'],
        }),
        width: '400px',
      }),
    );

    expect(writeServiceSpy.updateEntry).toHaveBeenCalledWith(
      {
        entry: 'expense0102',
        isInTotal: true,
        label: 'Odkurzacz',
        notes: 'Rata 2',
        order: 2,
        path: '2026/entries/dec/entries/extra/entries/expense/entries/expense01/entries',
        total: 950.5,
      },
      '2026/entries/month/entries/extra/entries/expense/entries/expense01/entries',
    );
    expect(snackBarSpy.open).toHaveBeenCalledWith('Dane zapisane.', 'Zamknij', { duration: 5000 });
  });

  it('edits direct leaf category under main category and shows error snackbar on failure', () => {
    const formService = TestBed.inject(FinanceFormService);
    const form = formService.buildAddTransactionForm('dec');
    form.get('amount')?.enable();
    form.get('notes')?.enable();
    form.patchValue({
      categoryPath: ['expense02'],
      month: 'dec',
      amount: 700,
      notes: '',
    });

    dialogSpy.open.and.returnValue({
      afterClosed: () => of({ form }),
    } as MatDialogRef<FinanceAddTransactionFormComponent>);
    writeServiceSpy.updateEntry.and.returnValue(throwError(() => new Error('Network error')));

    service.addTransaction();

    expect(writeServiceSpy.updateEntry).toHaveBeenCalledWith(
      {
        entry: 'expense02',
        isInTotal: true,
        label: 'Lokata',
        notes: null,
        order: 2,
        path: '2026/entries/dec/entries/extra/entries/expense/entries',
        total: 700,
      },
      '2026/entries/month/entries/extra/entries/expense/entries',
    );
    expect(service.isLoading).toBeFalse();
    expect(snackBarSpy.open).toHaveBeenCalledWith('Nie udało się zapisać danych.', 'Zamknij', { duration: 5000 });
  });
});
