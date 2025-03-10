import { TestBed } from '@angular/core/testing';
import { MatSnackBar, MatSnackBarRef, TextOnlySnackBar } from '@angular/material/snack-bar';
import { Router, NavigationStart } from '@angular/router';
import { Subject } from 'rxjs';
import { AlertService } from './alert.service';
import { SNACKBAR_TIME } from '@common/constants';

describe('AlertService', () => {
    let service: AlertService;
    let snackBarMock: jasmine.SpyObj<MatSnackBar>;
    let routerMock: jasmine.SpyObj<Router>;
    let routerEvents: Subject<unknown>;
    let snackBarRefMock: jasmine.SpyObj<MatSnackBarRef<TextOnlySnackBar>>;

    beforeEach(() => {
        snackBarRefMock = jasmine.createSpyObj('MatSnackBarRef', ['dismiss']);

        snackBarMock = jasmine.createSpyObj('MatSnackBar', ['open', 'dismiss']);
        snackBarMock.open.and.returnValue(snackBarRefMock);
        routerEvents = new Subject();
        routerMock = jasmine.createSpyObj('Router', [], { events: routerEvents.asObservable() });

        TestBed.configureTestingModule({
            providers: [AlertService, { provide: MatSnackBar, useValue: snackBarMock }, { provide: Router, useValue: routerMock }],
        });
        service = TestBed.inject(AlertService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should open snackbar when alert is called', () => {
        service.alert('Test message');
        expect(snackBarMock.open).toHaveBeenCalledWith('Test message', 'Fermer', {
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    });

    it('should open snackbar when alert is called', () => {
        const object = { message: 'hello' };
        service.alert(object);
        expect(snackBarMock.open).toHaveBeenCalledWith('{"message":"hello"}', 'Fermer', {
            panelClass: ['error-snackbar'],
            verticalPosition: 'top',
        });
    });

    it('should dismiss snackbar on NavigationStart event', () => {
        routerEvents.next(new NavigationStart(1, ''));
        expect(snackBarMock.dismiss).toHaveBeenCalled();
    });

    it('should not dismiss snackbar on non-NavigationStart events', () => {
        routerEvents.next({ id: 1, url: '' });
        expect(snackBarMock.dismiss).not.toHaveBeenCalled();
    });

    it('should open snackbar with correct parameters when notify is called', () => {
        service.notify('Test notify message');
        expect(snackBarMock.open).toHaveBeenCalledWith('Test notify message', 'Fermer', {
            panelClass: ['settings-tooltip'],
            verticalPosition: 'bottom',
            duration: SNACKBAR_TIME,
        });
    });

    it('should open snackbar with correct parameters when notify is called with an object', () => {
        const object = { message: 'notification' };
        service.notify(object);
        expect(snackBarMock.open).toHaveBeenCalledWith('{"message":"notification"}', 'Fermer', {
            panelClass: ['settings-tooltip'],
            verticalPosition: 'bottom',
            duration: SNACKBAR_TIME,
        });
    });

    it('should dismiss snackbar after SNACKBAR_TIME when notify is called', (done) => {
        service.notify('Auto-dismiss message');

        setTimeout(() => {
            expect(snackBarRefMock.dismiss).toHaveBeenCalled();
            done();
        }, SNACKBAR_TIME);
    });
});
