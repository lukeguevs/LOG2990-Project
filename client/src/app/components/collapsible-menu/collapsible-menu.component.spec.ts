// import { CommonModule } from '@angular/common';
// import { ChangeDetectorRef } from '@angular/core';
// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { Game } from '@common/constants';
// import { CollapsibleMenuComponent } from './collapsible-menu.component';

// describe('CollapsibleMenuComponent', () => {
//     let component: CollapsibleMenuComponent;
//     let fixture: ComponentFixture<CollapsibleMenuComponent>;

//     beforeEach(async () => {
//         await TestBed.configureTestingModule({
//             imports: [CollapsibleMenuComponent, CommonModule],
//             providers: [ChangeDetectorRef], // provide ChangeDetectorRef if needed
//         }).compileComponents();

//         fixture = TestBed.createComponent(CollapsibleMenuComponent);
//         component = fixture.componentInstance;
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });

//     describe('Input Properties', () => {
//         it('should correctly bind input properties', () => {
//             const gameList: Game[] = [
//                 { name: 'Game 1', id: 1 },
//                 { name: 'Game 2', id: 2 },
//             ];

//             component.label = 'Test Label';
//             component.games = gameList;
//             fixture.detectChanges();

//             expect(component.label).toBe('Test Label');
//             expect(component.games).toEqual(gameList);
//             expect(component.gameCount).toBe(2);
//         });
//     });

//     describe('toggleMenu', () => {
//         it('should toggle isMenuOpen when toggleMenu is called', () => {
//             const initialMenuState = component.isMenuOpen;
//             component.toggleMenu();
//             expect(component.isMenuOpen).toBe(!initialMenuState);
//         });

//         it('should update the menu height when toggleMenu is called', () => {
//             spyOn(component, 'updateMenuHeight');
//             component.toggleMenu();
//             expect(component.updateMenuHeight).toHaveBeenCalled();
//         });
//     });

//     describe('updateMenuHeight', () => {
//         it('should update menu height when menu is open', () => {
//             component.games = [
//                 { name: 'Game 1', id: 1 },
//                 { name: 'Game 2', id: 2 },
//                 { name: 'Game 3', id: 3 },
//             ];
//             component.isMenuOpen = true;

//             const menuElement = { nativeElement: { style: { height: '' } } };
//             component.menu = menuElement as any;
//             component.updateMenuHeight();

//             const cardHeight = 18;
//             const expectedHeight = Math.max(component.games.length * cardHeight, cardHeight);
//             expect(menuElement.nativeElement.style.height).toBe(`${expectedHeight}vmin`);
//         });

//         it('should set menu height to 0 when menu is closed', () => {
//             const menuElement = { nativeElement: { style: { height: '' } } };
//             component.menu = menuElement as any;
//             component.isMenuOpen = false;

//             component.updateMenuHeight();

//             expect(menuElement.nativeElement.style.height).toBe('0');
//         });
//     });

//     describe('ngOnChanges', () => {
//         it('should update gameCount and call updateMenuHeight when games input changes', () => {
//             spyOn(component, 'updateMenuHeight');

//             const newGames: Game[] = [
//                 { name: 'New Game 1', id: 1 },
//                 { name: 'New Game 2', id: 2 },
//             ];
//             component.games = newGames;
//             component.ngOnChanges({
//                 games: { currentValue: newGames, firstChange: false, isFirstChange: () => false },
//             });

//             expect(component.gameCount).toBe(2);
//             expect(component.updateMenuHeight).toHaveBeenCalled();
//         });
//     });

//     describe('ngAfterViewInit', () => {
//         it('should call updateMenuHeight after view is initialized', () => {
//             spyOn(component, 'updateMenuHeight');
//             component.ngAfterViewInit();
//             expect(component.updateMenuHeight).toHaveBeenCalled();
//         });
//     });

//     describe('ngAfterViewChecked', () => {
//         it('should call updateMenuHeight after view is checked', () => {
//             spyOn(component, 'updateMenuHeight');
//             component.ngAfterViewChecked();
//             expect(component.updateMenuHeight).toHaveBeenCalled();
//         });
//     });
// });
