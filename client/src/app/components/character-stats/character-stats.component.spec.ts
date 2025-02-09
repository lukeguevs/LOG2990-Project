import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CharacterStatsComponent, BASE_STATS, UPGRADED_STATS } from './character-stats.component';
import { DICE_ARRAY } from '@common/constants';

describe('CharacterStatsComponent', () => {
    let component: CharacterStatsComponent;
    let fixture: ComponentFixture<CharacterStatsComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CommonModule, CharacterStatsComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(CharacterStatsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize stats correctly', () => {
        expect(component.life).toBe(BASE_STATS);
        expect(component.speed).toBe(BASE_STATS);
        expect(component.attack).toBe(BASE_STATS);
        expect(component.defense).toBe(BASE_STATS);
        expect(component.max).toBe(UPGRADED_STATS);
    });

    it('should correctly generate dice array', () => {
        expect(component.diceArray(UPGRADED_STATS)).toEqual(DICE_ARRAY);
    });

    it('should correctly return dice face path', () => {
        expect(component.getDiceFace(BASE_STATS)).toBe('assets/dice_faces/dice4.png');
        expect(component.getDiceFace(UPGRADED_STATS)).toBe('assets/dice_faces/dice6.png');
    });

    it('should toggle life and reset speed when maxed', () => {
        component.toggleStatLS('life');
        expect(component.life).toBe(UPGRADED_STATS);
        expect(component.speed).toBe(BASE_STATS);
        component.toggleStatLS('speed');
        expect(component.speed).toBe(UPGRADED_STATS);
        expect(component.life).toBe(BASE_STATS);
    });

    it('should toggle attack and reset defense when maxed', () => {
        component.toggleStatAD('attack');
        expect(component.attack).toBe(UPGRADED_STATS);
        expect(component.defense).toBe(BASE_STATS);
        component.toggleStatAD('defense');
        expect(component.defense).toBe(UPGRADED_STATS);
        expect(component.attack).toBe(BASE_STATS);
    });

    it('should not exceed max stats', () => {
        component.toggleStatLS('life');
        component.toggleStatLS('life');
        expect(component.life).toBe(UPGRADED_STATS);
    });

    it('should not decrease stats below base value', () => {
        component.toggleStatLS('speed');
        expect(component.life).toBe(BASE_STATS);
        expect(component.speed).toBe(UPGRADED_STATS);
        component.toggleStatLS('life');
        expect(component.life).toBe(UPGRADED_STATS);
        expect(component.speed).toBe(BASE_STATS);
    });
});
