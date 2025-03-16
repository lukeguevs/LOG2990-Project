import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RightClickPopupComponent } from './right-click-popup.component';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { mockPlayers } from '@common/constants.spec';
import { AVATARS } from '@common/avatar';

describe('RightClickPopupComponent', () => {
  let component: RightClickPopupComponent;
  let fixture: ComponentFixture<RightClickPopupComponent>;
  const mockPlayer = mockPlayers[0];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatDialogModule],  // Importing necessary modules
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: mockPlayer },  // Mock data for the component
        { provide: MatDialogRef, useValue: {} }  // Mock MatDialogRef
      ]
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
    component.dialogRef = dialogRefSpy;
    component.onClose();
    expect(dialogRefSpy.close).toHaveBeenCalled();
  });

  it('should close the dialog when backdrop is clicked', () => {
    const dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);
    component.dialogRef = dialogRefSpy;
    component.onBackdropClick();
    expect(dialogRefSpy.close).toHaveBeenCalled();
  });
});
