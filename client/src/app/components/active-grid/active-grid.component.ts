import { CommonModule, NgOptimizedImage, NgStyle } from '@angular/common';
import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { RightClickPopupComponent } from '@app/components/right-click-popup/right-click-popup.component';
import { ActiveGridService } from '@app/services/active-grid/active-grid.service';
import { CombatService } from '@app/services/combat/combat.service';
import { PlayerService } from '@app/services/player/player.service';
import { SocketService } from '@app/services/socket/socket.service';
import { TurnService } from '@app/services/turn/turn-service';
import { AVATARS } from '@common/avatar';
import { ITEM_IMAGE_MAP, TILE_IMAGES } from '@common/constants';
import { Actions, Directions, ItemId, TileTypes } from '@common/enums';
import { ActiveGameEvents } from '@common/gateway-events';
import { Grid, ToggleDoor } from '@common/interfaces';
import { Position } from '@common/types';
import { BehaviorSubject, Subscription } from 'rxjs';

@Component({
    selector: 'app-active-grid',
    standalone: true,
    templateUrl: './active-grid.component.html',
    styleUrls: ['./active-grid.component.scss'],
    imports: [NgStyle, NgOptimizedImage, CommonModule],
})
export class ActiveGridComponent implements OnInit, OnDestroy {
    @Output() gridInitialized = new EventEmitter<Grid>();
    @Output() visibilityChange = new EventEmitter<boolean>();
    protected readonly itemId = ItemId;
    protected readonly itemImageMap = ITEM_IMAGE_MAP;
    private _dialogRef: MatDialogRef<RightClickPopupComponent> | undefined = undefined;
    private _grid: Grid;
    private _activeGrid: Subscription;
  

    constructor(
        private activeGridService: ActiveGridService,
        private playerService: PlayerService,
        private combatService: CombatService,
        private turnService: TurnService,
        private popUp: MatDialog,
        private socketService: SocketService,
    ) {}

    get grid() {
        return this._grid;
    }

    ngOnInit() {
        this.combatService.onCombatStarted();
        this.combatService.onCombatUpdate();
        this.toggleDoorListener(this.activeGridService.gridSubject);
        this.activeGridService.loadGrid(this.playerService.roomId);
        this.activeGridService.grid$.subscribe((grid) => {
            if (grid) {
                this._grid = grid;
            }
        });
        this.activeGridService.init();
    }

    ngOnDestroy() {
        if (this._activeGrid) {
            this._activeGrid.unsubscribe();
        }
        this.activeGridService.ngOnDestroy();
        this.socketService.off(ActiveGameEvents.DoorUpdate);
    }

    toggleDoorListener(gridSubject: BehaviorSubject<Grid | undefined>) {
        this.socketService.on<ToggleDoor>(ActiveGameEvents.DoorUpdate, (data) => {
            this.combatService.onToggledDoor(gridSubject, data);
        });
    }

    tileClick(event: MouseEvent, position: Position) {
        return this.activeGridService.handleClick({ event, position, grid: this._grid }, this.isCurrentTurn.bind(this));
    }

    onRightClick(event: MouseEvent, position: Position) {
        event.preventDefault();
        const data = this.tileClick(event, position);
        if (data) {
            this.openInfo(data as string, event);
        }
    }

    onTileDoubleClick(event: Position) {
        const { x, y } = event;
        const cell = this._grid.board[x][y];
        console.log(this.combatService.actionClicked);
        if (this.combatService.actionClicked) {
            if (this.isDoor(x, y)) {
                const newState = cell.tile === TileTypes.DOOR ? TileTypes.OPENED_DOOR : TileTypes.DOOR;
                console.log(newState);
                this.combatService.sendToggledDoor({ x, y }, this.playerService.roomId, newState);
            } else {
                this.combatService.isCombat = !!cell.canCombat;
                this.startCombat();
            }
        }
    }

    startCombat() {
        this.turnService.freezeTurn();
        this.combatService.onCombatStart.emit();
        this.combatService.sendCombatInit(this.playerService.roomId, this.playerService.player, Actions.START_COMBAT);
    }

    getAdjacentPlayers(rowIndex: number, colIndex: number) {
        return this.combatService.isSpecificPlayerAdjacent(rowIndex, colIndex, this.playerService.player.id, this._grid);
    }

    isDefined() {
        return this._grid;
    }

    isDoor(rowIndex: number, colIndex: number) {
        const tile = this._grid.board[rowIndex][colIndex].tile;
        return tile === TileTypes.DOOR || tile === TileTypes.OPENED_DOOR;
    }

    getTileImage(rowIndex: number, colIndex: number) {
        return TILE_IMAGES.get(this._grid.board[rowIndex][colIndex].tile) as string;
    }

    getPlayerAvatar(rowIndex: number, colIndex: number): string {
        const player = this._grid?.board[rowIndex][colIndex]?.player;
        return player?.avatar ? AVATARS.find((avatar) => avatar.name === player.avatar)?.image ?? AVATARS[0].image : AVATARS[0].image;
    }

    getTileSize() {
        return `calc(97vmin / ${this._grid?.gridSize})`;
    }

    onTileHovered(position: Position) {
        this.activeGridService.handleHovered(position);
    }

    onTileUnhovered(event?: MouseEvent) {
        this.activeGridService.handleUnhovered(event);
    }

    getReachableTile(position: Position) {
        return this.activeGridService.getReachableTile(position);
    }

    getHighlightedTile(position: Position) {
        return this.activeGridService.getHighlightedTile(position);
    }

    isCurrentUserPlayer(rowIndex: number, colIndex: number): boolean {
        const player = this.grid?.board[rowIndex][colIndex]?.player;
        return player?.id === this.playerService.player.id;
    }

    isCurrentTurn(rowIndex: number, colIndex: number) {
        return this.turnService.isMyTurn() && this.isCurrentUserPlayer(rowIndex, colIndex);
    }

    isMyTurn() {
        return this.turnService.isMyTurn();
    }

    getIsAction() {
        return this.combatService.actionClicked;
    }

    getPlayerLastDirection(rowIndex: number, colIndex: number): string {
        return this.grid?.board?.[rowIndex]?.[colIndex]?.player?.lastDirection || Directions.RIGHT;
    }

    private openInfo(data: string, event: MouseEvent) {
        if (!this._dialogRef) {
            this._dialogRef = this.popUp.open(RightClickPopupComponent, {
                hasBackdrop: false,
                data,
                position: { top: `${event.clientY}px`, left: `${event.clientX}px` },
            });
        }
        this._dialogRef.afterClosed().subscribe(() => {
            this._dialogRef = undefined;
        });

        this._dialogRef.backdropClick().subscribe(() => {
            if (this._dialogRef) this._dialogRef.close();
        });
    }
}
