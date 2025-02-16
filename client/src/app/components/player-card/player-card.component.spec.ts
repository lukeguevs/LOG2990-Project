import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Player, VirtualPlayerTypes } from '@common/interfaces';
import { PlayerCardComponent } from './player-card.component';
import { PlayerService } from '@app/services/player.service';

describe('PlayerCardComponent', () => {
    let component: PlayerCardComponent;
    let fixture: ComponentFixture<PlayerCardComponent>;
    let playerServiceMock: jasmine.SpyObj<PlayerService>;

    beforeEach(async () => {
        playerServiceMock = jasmine.createSpyObj('PlayerService', ['player']);
    
        await TestBed.configureTestingModule({
            imports: [PlayerCardComponent],
            providers: [
                { provide: PlayerService, useValue: playerServiceMock }
            ]
        }).compileComponents();
        
        fixture = TestBed.createComponent(PlayerCardComponent);
        component = fixture.componentInstance;
    
        component.player = { 
            id: '1',
            isHost: true,
            name: 'testPlayer',
            avatar: 'archer',
        } as Player;
        fixture.detectChanges();
    });    

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should display player name correctly', () => {
        component.player = { name: 'TestPlayer' } as Player;
        fixture.detectChanges();
        const nameElement = fixture.debugElement.query(By.css('.player-name')).nativeElement;
        expect(nameElement.textContent).toContain('TestPlayer');
    });

    it('should apply "highlight-player" class if the player is the current user', () => {
        playerServiceMock.player = { name: 'CurrentUser' } as Player;
        component.player = { name: 'CurrentUser' } as Player;
        fixture.detectChanges();

        const playerCard = fixture.debugElement.query(By.css('.player-card'));
        expect(playerCard.classes['highlight-player']).toBeTrue();
    });
    
    it('should NOT apply "highlight-player" class if the player is NOT the current user', () => {
        playerServiceMock.player = { name: 'CurrentUser' } as Player;
        component.player = { name: 'OtherPlayer' } as Player;
        fixture.detectChanges();

        const playerCard = fixture.debugElement.query(By.css('.player-card'));
        expect(playerCard.classes['highlight-player']).toBeFalsy();
    });

    it('should display agressive bot icon when player type is AGRESSIVE', () => {
        component.player = { type: VirtualPlayerTypes.AGRESSIVE } as Player;
        fixture.detectChanges();
        const imgElement = fixture.debugElement.query(By.css('.player-icon')).nativeElement;
        expect(imgElement.classList).toContain('bot-agressive');
    });

    it('should display defensive bot icon when player type is DEFENSIVE', () => {
        component.player = { type: VirtualPlayerTypes.DEFENSIVE } as Player;
        fixture.detectChanges();
        const imgElement = fixture.debugElement.query(By.css('.player-icon')).nativeElement;
        expect(imgElement.classList).toContain('bot-defensive');
    });

    // it('should open confirmation when clicking the kick button if the player is a host and the target is not a host', () => {
    //     playerServiceMock.player = { isHost: true } as Player;
    //     component.player = { isHost: false } as Player;
    //     fixture.detectChanges();
    
    //     const button = fixture.debugElement.query(By.css('.kick-button'));
    //     expect(button).toBeTruthy();
    
    //     button.triggerEventHandler('click', null);
    //     fixture.detectChanges();
    
    //     const confirmation = fixture.debugElement.query(By.css('.confirmation'));
    //     expect(confirmation).toBeTruthy();
    // });
    
    // it('should NOT display kick button when the player is NOT a host', () => {
    //     playerServiceMock.player = { isHost: false } as Player;
    //     component.player = { isHost: false } as Player;
    //     fixture.detectChanges();
    
    //     const button = fixture.debugElement.query(By.css('.kick-button'));
    //     expect(button).toBeNull();
    // });        

    // it('should emit "kick" event when confirming kick', () => {
    //     component.player = { 
    //         id: '1',
    //         isHost: true,
    //         name: 'testPlayer',
    //         avatar: 'archer',
    //     } as Player;
    //     spyOn(component.kick, 'emit');
    //     component.isConfirmationVisible = true;
    //     fixture.detectChanges();
        
    //     const confirmButton = fixture.debugElement.query(By.css('.confirmation-prompt-buttons button:first-child'));
    //     expect(confirmButton).toBeTruthy();
    //     confirmButton.triggerEventHandler('click', null);
        
    //     expect(component.kick.emit).toHaveBeenCalled();
    // });
    
    // it('should hide confirmation when cancelling kick', () => {
    //     component.player = { 
    //         id: '1',
    //         isHost: true,
    //         name: 'testPlayer',
    //         avatar: 'archer',
    //     } as Player;
    //     component.isConfirmationVisible = true;
    //     fixture.detectChanges();
        
    //     const cancelButton = fixture.debugElement.query(By.css('.confirmation-prompt-buttons button:last-child'));
    //     expect(cancelButton).toBeTruthy();
    //     cancelButton.triggerEventHandler('click', null);
        
    //     expect(component.isConfirmationVisible).toBeFalse();
    // });
});
