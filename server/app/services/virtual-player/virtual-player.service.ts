import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Player } from '@common/interfaces';
import { Actions, VirtualPlayerTypes } from '@common/enums';
import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { ModuleRef } from '@nestjs/core';
import { TURN_DELAY } from '@common/constants';

@Injectable()
export class VirtualPlayerService implements OnModuleInit {
    private gameLogicGateway: GameLogicGateway;

    constructor(private moduleRef: ModuleRef) {}

    onModuleInit() {
        this.gameLogicGateway = this.moduleRef.get(GameLogicGateway);
    }

    turnAction(roomId: string, player: Player) {
        setTimeout(
            () => {
                if (player.type === VirtualPlayerTypes.DEFENSIVE) {
                    this.gameLogicGateway.handleEndTurn({ roomId });
                } else {
                    this.gameLogicGateway.handleEndTurn({ roomId });
                }
            },
            TURN_DELAY * 1000 + 15000 * Math.random(),
        );
    }

    combatAnswer(virtualPlayer: Player, roomId: string) {
        setTimeout(() => {
            if (virtualPlayer.type === VirtualPlayerTypes.DEFENSIVE && (virtualPlayer.escapeAttempts ?? 1) > 0) {
                Logger.log(virtualPlayer.escapeAttempts);
                this.gameLogicGateway.handleCombatAction({
                    playerId: virtualPlayer.id,
                    action: Actions.ESCAPE,
                    roomId,
                });
            } else {
                this.gameLogicGateway.handleCombatAction({
                    playerId: virtualPlayer.id,
                    action: Actions.ATTACK,
                    roomId,
                });
            }
        }, 2000);
    }
    moveAction() {
        // send move action to players
    }
    combatAction() {
        // if next to player, start combat
    }
    doorAction() {
        // if no items or players reachable go to door and try to open
    }
    seekItems(roomId: string, player: Player) {
        // const board = this.gameLogicGateway.requestBoard(roomId);
        // this.moveAction(roomId, player, place)
    }
    seekPlayers(roomId: string, player: Player) {
        // const board = this.gameLogicGateway.requestBoard(roomId);
        // this.moveAction(roomId, player, place)
    }
}
