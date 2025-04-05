import { CombatResults } from '@common/enums';
import { GameState } from '@common/interfaces';

export interface AttackResult {
    message: CombatResults;
    gameState: GameState;
}
