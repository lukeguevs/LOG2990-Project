import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, convertToParamMap, ParamMap } from '@angular/router';
import { PlayerService } from '@app/services/player.service';
import { PlayerNameSelectionComponent } from './player-name-selection.component';
import { BehaviorSubject } from 'rxjs';

describe('PlayerNameSelectionComponent', () => {
    let component: PlayerNameSelectionComponent;
    let fixture: ComponentFixture<PlayerNameSelectionComponent>;
    let mockPlayerService: jasmine.SpyObj<PlayerService>;
    let paramMapSubject: BehaviorSubject<ParamMap>;

    beforeEach(async () => {
        mockPlayerService = jasmine.createSpyObj('PlayerService', ['selectAvatar'], {
            player: { name: '' },
        });
        paramMapSubject = new BehaviorSubject(convertToParamMap({ id: '123' }));

        await TestBed.configureTestingModule({
            imports: [FormsModule, PlayerNameSelectionComponent],
            providers: [
                { provide: PlayerService, useValue: mockPlayerService },
                {
                    provide: ActivatedRoute,
                    useValue: {
                        paramMap: paramMapSubject.asObservable(),
                    },
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayerNameSelectionComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
        expect(component.isVisible).toBeTrue();
        expect(component.backGround).toBe('assets/creation_cards_back_ground.png');
        expect(component.username).toBe('');
    });

    it('should set id from route params', () => {
        expect(component.id).toBe('123');
    });

    describe('validateUsername', () => {
        it('should return true for non-empty username', () => {
            component.username = 'TestUser';
            expect(component.validateUsername()).toBeTrue();
        });

        it('should return false for empty username', () => {
            component.username = '   ';
            expect(component.validateUsername()).toBeFalse();
        });
    });

    describe('xButtonClick', () => {
        it('should set isVisible to false and emit the change', () => {
            spyOn(component.isVisibleChange, 'emit');
            component.xButtonClick();
            expect(component.isVisible).toBeFalse();
            expect(component.isVisibleChange.emit).toHaveBeenCalledWith(false);
        });
    });

    describe('validateButtonClick', () => {
        it('should set isVisible to false, emit the change, set player name, and call selectAvatar', () => {
            spyOn(component.isVisibleChange, 'emit');
            component.username = 'TestUser';
            component.validateButtonClick();
            expect(component.isVisible).toBeFalse();
            expect(component.isVisibleChange.emit).toHaveBeenCalledWith(false);
            expect(mockPlayerService.player.name).toBe('TestUser');
            expect(mockPlayerService.selectAvatar).toHaveBeenCalled();
        });
    });
});
