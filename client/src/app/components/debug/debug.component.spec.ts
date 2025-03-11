import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DebugComponent } from './debug.component';
import { DebugService } from '@app/services/debug-service/debug-service.service';
import { PlayerService } from '@app/services/player/player.service';

describe('DebugComponent', () => {
    let component: DebugComponent;
    let fixture: ComponentFixture<DebugComponent>;
    let mockDebugService: jasmine.SpyObj<DebugService>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;

    beforeEach(async () => {
        mockDebugService = jasmine.createSpyObj('DebugService', ['toggleDebug', 'getDebug']);
        mockPlayerService = jasmine.createSpyObj('PlayerService', [], { player: { isHost: true }, roomId: 'room1' });

        await TestBed.configureTestingModule({
            imports: [DebugComponent],
            providers: [
                { provide: DebugService, useValue: mockDebugService },
                { provide: PlayerService, useValue: mockPlayerService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(DebugComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should toggle debug mode when toggleDebug is called', () => {
        mockDebugService.getDebug.and.returnValue(true);
        component.toggleDebug();
        expect(mockDebugService.toggleDebug).toHaveBeenCalledWith('room1');
        expect(component.getDebug()).toBe('activé');
    });

    it('should update debug status correctly', () => {
        mockDebugService.getDebug.and.returnValue(false);
        component.toggleDebug();
        expect(component.getDebug()).toBe('désactivé');
    });

    it('should listen for "d" key press and toggle debug mode', () => {
        spyOn(component, 'toggleDebug');
        const event = new KeyboardEvent('keydown', { key: 'd' });
        document.dispatchEvent(event);
        expect(component.toggleDebug).toHaveBeenCalled();
    });
});
