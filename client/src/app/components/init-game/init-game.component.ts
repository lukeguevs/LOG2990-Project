import { Component, OnInit } from '@angular/core';
import { ActionLogicService } from '@app/services/action-logic.service';
// import { BoardCell } from '@common/interfaces';


@Component({
  selector: 'app-init-game',
  templateUrl: './init-game.component.html',
  styleUrls: ['./init-game.component.scss']
})
export class InitGameComponent implements OnInit {
  constructor(private actionLogicService: ActionLogicService
  ) {}
  // private mapData: BoardCell[][]

  ngOnInit() {
    this.actionLogicService.onGameUpdate().subscribe((mapData) => {
      console.log('Game started, map received:', mapData);
      // this.mapData = mapData;
    });
  }
}
