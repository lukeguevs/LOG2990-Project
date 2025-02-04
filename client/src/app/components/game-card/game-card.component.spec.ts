import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatTooltipModule } from '@angular/material/tooltip';
import { GameCardComponent } from './game-card.component';
import { GameSizes } from '@common/constants';

describe('GameCardComponent', () => {
    let component: GameCardComponent;
    let fixture: ComponentFixture<GameCardComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [GameCardComponent, MatTooltipModule],
        }).compileComponents();

        fixture = TestBed.createComponent(GameCardComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('Input Properties', () => {
        it('should correctly bind input properties', () => {
            component.imagePayload = 'base64ImageData';
            component.name = 'Test Game';
            component.gridSize = GameSizes.BIG;
            component.gameMode = 'Classic';
            component.lastModified = '2025-02-04';
            component.isHidden = false;
            component.description = 'Test Description';

            fixture.detectChanges();

            expect(component.imagePayload).toBe('base64ImageData');
            expect(component.name).toBe('Test Game');
            expect(component.gridSize).toBe(GameSizes.BIG);
            expect(component.gameMode).toBe('Classic');
            expect(component.lastModified).toBe('2025-02-04');
            expect(component.isHidden).toBeFalse();
            expect(component.description).toBe('Test Description');
        });
    });

    describe('onEdit', () => {
        it('should emit edit event when onEdit is called', () => {
            spyOn(component.edit, 'emit');
            component.onEdit();
            expect(component.edit.emit).toHaveBeenCalled();
        });
    });

    describe('onHide', () => {
        it('should toggle isHidden and emit hide event', () => {
            spyOn(component.hide, 'emit');
            component.isHidden = false;

            component.onHide();

            expect(component.isHidden).toBeTrue();
            expect(component.hide.emit).toHaveBeenCalled();

            component.onHide();

            expect(component.isHidden).toBeFalse();
            expect(component.hide.emit).toHaveBeenCalledTimes(2);
        });
    });

    describe('onDelete', () => {
        it('should emit delete event when onDelete is called', () => {
            spyOn(component.delete, 'emit');
            component.onDelete();
            expect(component.delete.emit).toHaveBeenCalled();
        });
    });
});
