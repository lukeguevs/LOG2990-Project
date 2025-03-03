import { Component } from '@angular/core';
import { TimeService } from '@app/services/time.service';

@Component({
  selector: 'app-timer',
  imports: [],
  templateUrl: './timer.component.html',
  styleUrl: './timer.component.scss'
})
export class TimerComponent {
  time: number;
  constructor (timerServicer: TimeService){}
}
