import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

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
    
    it('should set initialPlayers and remainingPlayers on init', () => {
        component.ngOnInit();
        expect(component.players).toEqual([]);
        expect(component.disconnectedPlayers).toEqual([]);
    });
    
    it('should return false if player is not disconnected', () => {
        component.players = [{ id: '1', name: 'Player 1', isHost: true }];
        expect(component.isPlayerDisconnected('1')).toBe(false);
    });

    it('should return true if player is disconnected', () => {
        component.players = [{ id: '1', name: 'Player 1', isHost: true }];
        expect(component.isPlayerDisconnected('2')).toBe(true);
    });

    it('should return false if no remaining players', () => {
        component.players = [];
        expect(component.isPlayerDisconnected('1')).toBe(false);
    });

});
