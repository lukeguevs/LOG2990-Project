import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PlayerCardComponent } from '@app/components/player-card/player-card.component';
import { Player } from '@common/interfaces';
import { LoadingPageComponent } from './loading-page.component';

describe('LoadingPageComponent', () => {
    let component: LoadingPageComponent;
    let fixture: ComponentFixture<LoadingPageComponent>;
    const LOADING_DOTS_INTERVAL = 500;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [LoadingPageComponent, PlayerCardComponent, CommonModule],
        }).compileComponents();
    });

    beforeEach(() => {
        jasmine.clock().install();
        fixture = TestBed.createComponent(LoadingPageComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        jasmine.clock().uninstall();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should generate a random access code', () => {
        expect(component.accessCode).toBeTruthy();
        expect(component.accessCode.length).toBeGreaterThan(0);
    });

    it('should initialize with loading state', () => {
        expect(component.isLoading).toBeTrue();
    });

    it('should increment loadingDots up to N_LOADING_DOTS and reset', () => {
        expect(component.loadingDots).toBe('');

        jasmine.clock().tick(LOADING_DOTS_INTERVAL);
        expect(component.loadingDots).toBe('.');

        jasmine.clock().tick(LOADING_DOTS_INTERVAL);
        expect(component.loadingDots).toBe('..');

        jasmine.clock().tick(LOADING_DOTS_INTERVAL);
        expect(component.loadingDots).toBe('...');

        jasmine.clock().tick(LOADING_DOTS_INTERVAL);
        expect(component.loadingDots).toBe('');

        jasmine.clock().tick(LOADING_DOTS_INTERVAL);
        expect(component.loadingDots).toBe('.');
    });

    it('should add a virtual player', () => {
        component.players = [];
        component.addVirtualPlayer();
        expect(component.players.length).toBe(1);
        expect(component.players[0].name).toContain('Joueur virtuel');
    });

    it('should not add a player if max limit is reached', () => {
        // eslint-disable-next-line @typescript-eslint/no-magic-numbers
        component.players = Array(component.maxPlayers).fill({ id: (Math.random() * 1000).toString(), name: 'Test', host: false });
        component.addVirtualPlayer();
        expect(component.players.length).toBe(component.maxPlayers);
    });

    it('should remove a player when kicked', () => {
        const player: Player = { id: '1', host: true, name: 'Test Player' };
        component.players = [player];
        component.onKick(player);
        expect(component.players.length).toBe(0);
    });

    it('should disable start game button when players are below minimum', () => {
        component.players = [];
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector('.start-game');
        expect(button.disabled).toBeTrue();
    });

    it('should enable start game button when players meet the minimum', () => {
        component.players = Array(component.minPlayers).fill({ imageAvatar: '', name: 'Test' });
        fixture.detectChanges();
        const button = fixture.nativeElement.querySelector('.start-game');
        expect(button.disabled).toBeFalse();
    });

    it('should set isLoading to true if players are below max', () => {
        component.players = Array(component.maxPlayers - 1).fill({ imageAvatar: '', name: 'Test' });
        component.checkLoadingState();
        expect(component.isLoading).toBeTrue();
    });

    it('should set isLoading to false if players reach max', () => {
        component.players = Array(component.maxPlayers).fill({ imageAvatar: '', name: 'Test' });
        component.checkLoadingState();
        expect(component.isLoading).toBeFalse();
    });

    it('should trigger an alert when startGame is called', () => {
        spyOn(window, 'alert');
        component.startGame();
        expect(window.alert).toHaveBeenCalledWith('Partie commencée');
    });
});
