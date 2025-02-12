import { Controller } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer, SubscribeMessage } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ namespace: '/game-room', cors: { origin: '*' } }) // Set CORS and namespace
@Controller('game-room')
export class GameRoomController {
    @WebSocketServer() server: Server;

    // Event listener for the "joinGame" event
    @SubscribeMessage('joinGame')
    handleJoinGame(client: Socket, payload: { code: string }): void {
        const isValidCode = this.validateAccessCode(payload.code);

        if (isValidCode) {
            client.join('gameRoom');
            client.emit('codeValidation', { success: true });
        } else {
            client.emit('codeValidation', { success: false });
        }
    }

    // Event listener for the "selectAvatar" event
    @SubscribeMessage('selectAvatar')
    handleSelectAvatar(client: Socket, payload: { avatarId: string }): void {
        const isAvailable = this.checkAvatarAvailability(payload.avatarId);

        if (isAvailable) {
            this.server.emit('avatarUpdate', { avatarId: payload.avatarId, available: false });
        }
    }

    // Helper function to validate access code
    private validateAccessCode(code: string): boolean {
        // Implement your validation logic here
        return true; // Assume code is valid for now
    }

    // Helper function to check avatar availability
    private checkAvatarAvailability(avatarId: string): boolean {
        // Implement avatar availability logic here
        return true; // Assume avatar is available for now
    }
}
