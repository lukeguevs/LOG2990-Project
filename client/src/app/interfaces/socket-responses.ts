import { Player } from '@common/interfaces';

export interface SocketResponse {
    success: boolean;
    message: string;
}
export interface LockResponse {
    isLocked: boolean;
}
export interface SelectAvatarResponse {
    player: Player;
}
export interface CreateGameResponse {
    message?: string;
    roomId?: string;
}
