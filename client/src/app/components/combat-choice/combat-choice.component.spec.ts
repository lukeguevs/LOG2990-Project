// import { ComponentFixture, TestBed } from '@angular/core/testing';
// import { CombatChoiceComponent } from './combat-choice.component';
// import { TimeService } from '@app/services/time/time.service';
// import { PlayerService } from '@app/services/player/player.service';
// import { CombatService } from '@app/services/combat/combat.service';

// describe('CombatChoiceComponent', () => {
//     let component: CombatChoiceComponent;
//     let fixture: ComponentFixture<CombatChoiceComponent>;
//     let mockPlayerService: jasmine.SpyObj<PlayerService>;
//     let mockCombatService: jasmine.SpyObj<CombatService>;
//     let timerService: jasmine.SpyObj<TimeService>

//     beforeEach(async () => {
//         timerService = jasmine.createSpyObj('TimeService', ['init']);
//         mockPlayerService = jasmine.createSpyObj('PlayerService', ['player']);
//         mockCombatService = jasmine.createSpyObj('MockCombatService', ['isCombat']);

//         await TestBed.configureTestingModule({
//             imports: [],
//             providers: [
//                 { provide: TimeService, useValue: timerService },
//                 { provide: PlayerService, useValue: mockPlayerService },
//                 { provide: CombatService, useValue: mockCombatService},
//             ]
//         }).compileComponents();

//         fixture = TestBed.createComponent(CombatChoiceComponent);
//         component = fixture.componentInstance;
//         fixture.detectChanges();
//     });

//     it('should create', () => {
//         expect(component).toBeTruthy();
//     });
// });
