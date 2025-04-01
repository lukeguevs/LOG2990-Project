import { Grid, Path, Player, RoomData } from '@common/interfaces';
import { GridInfo } from '@app/interfaces/item-search-interface';
import { ItemId } from '@common/enums';

export const MILLISECOND_MULTIPLIER = 1000;
export const THINKING_TIME = 8000;
export const ATTACK_DECISION_TIME = 200;
export const TAKE_ITEM_DELAY = 2000;

export interface VirtualSeek {
    player: Player;
    gridInfo?: GridInfo;
    room: RoomData;
    roomId: string;
    hasActionsLeft: boolean;
    hasOpenedDoor?: boolean;
}

export interface VirtualPath {
    roomId: string;
    player: Player;
    path: Path;
    grid: Grid;
    hasActionLeft: boolean;
    hasOpenedDoor?: boolean;
}
export interface SeekResult {
    hasActionsLeft: boolean;
    hasOpenedDoor?: boolean;
}

export const ITEM_INFO: Map<string, boolean> = new Map<string, boolean>([
    [ItemId.ITEM_1, false],
    [ItemId.ITEM_2, true],
    [ItemId.ITEM_3, false],
    [ItemId.ITEM_4, false],
    [ItemId.ITEM_5,false],
    [ItemId.ITEM_6, true]
]);

