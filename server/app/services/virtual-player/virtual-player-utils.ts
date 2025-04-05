import { Path, Player, RoomData } from '@common/interfaces';
import { GridInfo } from '@app/interfaces/item-search-interface';
import { ItemId } from '@common/enums';
import { Position } from '@common/types';

export const MILLISECOND_MULTIPLIER = 1000;
export const THINKING_TIME = 2500;
export const ATTACK_DECISION_TIME = 200;
export const TAKE_ITEM_DELAY = 1000;

export interface VirtualSeek {
    player: Player;
    gridInfo?: GridInfo;
    room: RoomData;
    roomId: string;
}

export interface VirtualPath {
    gridInfo: GridInfo;
    player: Player;
    path: Path;
}

export interface PathSeek {
    targetPositions: Position[];
    speed?: number;
    isLookingForFlag?: boolean;
}

export interface ItemSeek {
    isOffensive: boolean;
    isLookingForFlag?: boolean;
}

export const ITEM_INFO: Map<string, boolean> = new Map<string, boolean>([
    [ItemId.ITEM_1, false],
    [ItemId.ITEM_2, true],
    [ItemId.ITEM_3, false],
    [ItemId.ITEM_4, false],
    [ItemId.ITEM_5, false],
    [ItemId.ITEM_6, true],
    [ItemId.ITEM_FLAG, true],
]);
