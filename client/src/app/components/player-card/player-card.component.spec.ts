import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerCardComponent } from './player-card.component';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';

describe('PlayerCardComponent', () => {
    let component: PlayerCardComponent;
    let fixture: ComponentFixture<PlayerCardComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PlayerCardComponent, CommonModule],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PlayerCardComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should display player name correctly', () => {
        component.name = 'Test Player';
        fixture.detectChanges();
        const nameElement = fixture.nativeElement.querySelector('.player-details p');
        expect(nameElement.textContent).toContain('Test Player');
    });

    it('should display player avatar correctly', () => {
        component.avatar.name = 'Archer';
        fixture.detectChanges();
        const imgElement = fixture.nativeElement.querySelector('.player-details img');
        expect(imgElement.src).toContain('assets/Avatar_PNG/Archer.png');
    });

    it('should emit kick event when the button is clicked', () => {
        spyOn(component.kick, 'emit');
        fixture.detectChanges();
        const button = fixture.debugElement.query(By.css('.player-actions button'));
        button.triggerEventHandler('click', null);
        expect(component.kick.emit).toHaveBeenCalled();
    });
});
