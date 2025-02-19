import { TestBed } from '@angular/core/testing';
import { AlertService } from './alert.service';
import { MatSnackBar } from '@angular/material/snack-bar';

describe('AlertService', () => {
    let service: AlertService;
    let snackBarSpy: jasmine.SpyObj<MatSnackBar>;

    beforeEach(() => {
        const spy = jasmine.createSpyObj('MatSnackBar', ['open']);

        TestBed.configureTestingModule({
            providers: [AlertService, { provide: MatSnackBar, useValue: spy }],
        });

        service = TestBed.inject(AlertService);
        snackBarSpy = TestBed.inject(MatSnackBar) as jasmine.SpyObj<MatSnackBar>;
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should open a snackbar with the correct message and options', () => {
        const testMessage = 'Test error message';
        service.alert(testMessage);

        expect(snackBarSpy.open).toHaveBeenCalledWith(testMessage, 'Close', {
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    });
});
