// import { CommonModule } from '@angular/common';
// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { BASE_STATS, CharacterStatsComponent, UPGRADED_STATS } from './character-stats.component';

// describe('CharacterStatsComponent', () => {
//     let component: CharacterStatsComponent;
//     let fixture: ComponentFixture<CharacterStatsComponent>;

//     beforeEach(async () => {
//         await TestBed.configureTestingModule({
//             imports: [CommonModule, CharacterStatsComponent],
//         }).compileComponents();

//         fixture = TestBed.createComponent(CharacterStatsComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });

//     it('should initialize stats correctly', () => {
//         expect(component.stats.life).toBe(BASE_STATS);
//         expect(component.stats.speed).toBe(BASE_STATS);
//         expect(component.stats.attack).toBe(BASE_STATS);
//         expect(component.stats.defense).toBe(BASE_STATS);
//         expect(component.max).toBe(UPGRADED_STATS);
//     });

//     it('should toggle life and reset speed when maxed', () => {
//         component.toggleStatLS('life');
//         expect(component.stats.life).toBe(UPGRADED_STATS);
//         expect(component.stats.speed).toBe(BASE_STATS);
//         component.toggleStatLS('speed');
//         expect(component.stats.speed).toBe(UPGRADED_STATS);
//         expect(component.stats.life).toBe(BASE_STATS);
//     });

//     it('should toggle attack and reset defense when maxed', () => {
//         component.toggleStatAD('attack');
//         expect(component.stats.attack).toBe(UPGRADED_STATS);
//         expect(component.stats.defense).toBe(BASE_STATS);
//         component.toggleStatAD('defense');
//         expect(component.stats.defense).toBe(UPGRADED_STATS);
//         expect(component.stats.attack).toBe(BASE_STATS);
//     });

//     it('should not exceed max stats', () => {
//         component.toggleStatLS('life');
//         component.toggleStatLS('life');
//         expect(component.stats.life).toBe(UPGRADED_STATS);
//     });

//     it('should not decrease stats below base value', () => {
//         component.toggleStatLS('speed');
//         expect(component.stats.life).toBe(BASE_STATS);
//         expect(component.stats.speed).toBe(UPGRADED_STATS);
//         component.toggleStatLS('life');
//         expect(component.stats.life).toBe(UPGRADED_STATS);
//         expect(component.stats.speed).toBe(BASE_STATS);
//     });
// });
