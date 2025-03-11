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

export enum ActiveGameEvents {
    PlayerAction = 'playerAction',
    ActionUpdate = 'actionUpdate',
    CombatAction = 'combatAction',
    CombatUpdate = 'combatUpdate',
    MovePlayer = 'movePlayer',
    PlayerNextPosition = 'playerNextPosition',
    PlayerStartedMoving = 'playerStartedMoving',
    PlayerStoppedMoving = 'PlayerStoppedMoving',
}

export enum TimerEvents{
    StartTimer = 'start-timer',
    StopTimer = 'stop-timer',
    TimerUpdate = 'timer-update',
    TimerEnd = 'timer-end',
}
