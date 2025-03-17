import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { AVATARS } from '@common/avatar';
import { MOCK_PLAYERS } from '@common/constants.spec';
import { RightClickPopupComponent } from './right-click-popup.component';

describe('RightClickPopupComponent', () => {
    let component: RightClickPopupComponent;
    let fixture: ComponentFixture<RightClickPopupComponent>;
    const mockPlayer = { ...MOCK_PLAYERS[0] };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MatDialogModule],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: mockPlayer },
                { provide: MatDialogRef, useValue: {} },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(RightClickPopupComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should correctly set player image and name when data is a player', () => {
        expect(component.playerImage).toBe(AVATARS.find((avatar) => avatar.name === mockPlayer.avatar)?.icon);
        expect(component.displayText).toBe(mockPlayer.name);
    });

    it('should correctly set the displayText when data is a string', () => {
        const mockString = 'Test String';
        component.data = mockString;
        component.ngOnInit();

        expect(component.displayText).toBe(mockString);
    });

    it('should close the dialog when onClose is called', () => {
        const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (component as any).dialogRef = dialogRefSpy;
        component.onClose();
        expect(dialogRefSpy.close).toHaveBeenCalled();
    });

    it('should close the dialog when backdrop is clicked', () => {
        const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (component as any).dialogRef = dialogRefSpy;
        component.onBackdropClick();
        expect(dialogRefSpy.close).toHaveBeenCalled();
    });

    it('should return AVATARS[0].icon when player.avatar is undefined', () => {
        const player = { ...mockPlayer, avatar: undefined };
        expect(component.getPlayerImage(player)).toBe(AVATARS[0].icon);
    });

    describe('getPlayerImage', () => {
        it('should correctly set player image and name when data is a player', () => {
            expect(component.playerImage).toBe(AVATARS.find((avatar) => avatar.name === mockPlayer.avatar)?.icon);
            expect(component.displayText).toBe(mockPlayer.name);
        });

        it('should return the default avatar image when player.avatar does not match any avatar name', () => {
            const wrongPlayer = {
                ...mockPlayer,
                avatar: 'WrongAvatarName',
            };

            expect(component.getPlayerImage(wrongPlayer)).toBe(AVATARS[0].icon);
        });

        it('should return the default avatar image when player.avatar is undefined', () => {
            const wrongPlayer = {
                ...mockPlayer,
                avatar: undefined,
            };

            expect(component.getPlayerImage(wrongPlayer)).toBe(AVATARS[0].icon);
        });
    });
});
