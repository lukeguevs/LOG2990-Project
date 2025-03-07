export enum GameRoomEvents {
    JoinGame = 'joinGame',
    AvatarUpdate = 'avatarUpdate',
    RoomUpdate = 'roomUpdateResponse',
    KickPlayer = 'kickPlayer',
    ToggleLock = 'toggleLock',
    AddVirtualPlayer = 'addVirtualPlayer',
    KickUpdate = 'kickUpdate',
    StartGame = 'startGame',
}

export enum TimerEvents{
    StartTimer = 'start-timer',
    StopTimer = 'stop-timer',
    TimerUpdate = 'timer-update',
    TimerEnd = 'timer-end',
}