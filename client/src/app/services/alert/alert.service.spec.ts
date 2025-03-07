import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, NavigationStart } from '@angular/router';
import { Subject } from 'rxjs';
import { AlertService } from './alert.service';

describe('AlertService', () => {
    let service: AlertService;
    let snackBarMock: jasmine.SpyObj<MatSnackBar>;
    let routerMock: jasmine.SpyObj<Router>;
    let routerEvents: Subject<unknown>;

    beforeEach(() => {
        snackBarMock = jasmine.createSpyObj('MatSnackBar', ['open', 'dismiss']);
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
});
