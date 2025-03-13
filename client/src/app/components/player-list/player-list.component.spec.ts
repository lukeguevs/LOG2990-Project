import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { PlayerListComponent } from './player-list.component';

describe('PlayerListComponent', () => {
    let component: PlayerListComponent;
    let fixture: ComponentFixture<PlayerListComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                PlayerListComponent,
                HttpClientTestingModule
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PlayerListComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should return false if player is not disconnected', () => {
        component.remainingPlayers = [{ id: '1', name: 'Player 1', isHost: true }];
        expect(component.isPlayerDisconnected('1')).toBe(false);
    });

    it('should return true if player is disconnected', () => {
        component.remainingPlayers = [{ id: '1', name: 'Player 1', isHost: true }];
        expect(component.isPlayerDisconnected('2')).toBe(true);
    });

    it('should return false if no remaining players', () => {
        component.remainingPlayers = [];
        expect(component.isPlayerDisconnected('1')).toBe(false);
    });

    it('should set initialPlayers and remainingPlayers on init', () => {
        component.ngOnInit();
        expect(component.initialPlayers).toEqual([]);
        expect(component.remainingPlayers).toEqual([]);
    });
});
