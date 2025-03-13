import { GameRoomController } from '@app/controllers/game-room/game-room.controller';
import { BoardController } from '@app/controllers/game/game.controller';
import { Game, gameSchema } from '@app/model/database/game';
import { GameRoomService } from '@app/services/game-room/game-room.service';
import { BoardService } from '@app/services/game/game.service';
import { TimerService } from '@app/services/time/time.service';
import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { TurnService } from 'app/services/turns/turn-service';
import { GameGateway } from './gateways/game-logic/game-logic.gateway';
import { GameRoomGateway } from './gateways/game-room/game-room.gateway';
import { TimerGateway } from './gateways/timer/timer.gateway';
import { GameService } from './services/action-logic/action-logic.service';
import { CombatService } from './services/combat-logic/combat-logic.service';
import { StartGameService } from './services/start-game/start-game.service';
import { DebugService } from '@app/services/debug/debug-service.service';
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
       
        GameService,
       
        GameGateway,
       
        TimerService,
       
        TimerGateway,
       
        CombatService,
       
        TurnService,
        DebugService,
    ,
    ],
})
export class AppModule {}
