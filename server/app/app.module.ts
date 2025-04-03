import { BoardController } from '@app/controllers/board/board.controller';
import { GameRoomController } from '@app/controllers/game-room/game-room.controller';
import { Game, gameSchema } from '@app/model/database/game';
import { BoardService } from '@app/services/board/board.service';
import { DebugService } from '@app/services/debug/debug-service.service';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { TimerService } from '@app/services/time/time.service';
import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { TurnService } from '@app/services/turns/turn-service';
import { GameLogicGateway } from '@app/gateways/game-logic/game-logic.gateway';
import { GameRoomGateway } from '@app/gateways/game-room/game-room.gateway';
import { ItemGateway } from '@app/gateways/items/items.gateway';
import { TimerGateway } from '@app/gateways/timer/timer.gateway';
import { CombatService } from '@app/services/combat-logic/combat-logic.service';
import { ItemService } from '@app/services/items/items.service';
import { MovementService } from '@app/services/movement-logic/movement-logic.service';
import { StartGameService } from '@app/services/start-game/start-game.service';
import { EndGameService } from '@app/services/active-game/active-game.service';
import { VirtualPlayerService } from '@app/services/virtual-player/virtual-player.service';
import { GameModeGateway } from '@app/gateways/game-mode/game-mode.gateway';
import { GameModeService } from '@app/services/game-mode/game-mode.service';
import { ChatGateWay } from '@app/gateways/chat/chat.gateway';
import { ChatService } from '@app/services/chat/chat.service';
@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),
        MongooseModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (config: ConfigService) => ({
                uri: config.get<string>('DATABASE_CONNECTION_STRING'),
            }),
        }),
        MongooseModule.forFeature([{ name: Game.name, schema: gameSchema }]),
    ],
    controllers: [BoardController, GameRoomController],
    providers: [
        BoardService,
        Logger,
        GameRoomGateway,
        GameRoomService,
        StartGameService,
        GameLogicGateway,
        GameModeGateway,
        ChatGateWay,
        TimerService,
        TimerGateway,
        CombatService,
        TurnService,
        DebugService,
        MovementService,
        EndGameService,
        VirtualPlayerService,
        ItemGateway,
        GameModeService,
        ChatService,
        ItemService,
    ],
})
export class AppModule {}
