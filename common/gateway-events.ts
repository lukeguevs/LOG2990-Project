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
    CombatStarted = 'combatStarted',
    CombatInitiated = 'combatInitiated',
    CombatAction = 'combatAction',
    CombatUpdate = 'combatUpdate',
    MovePlayer = 'movePlayer',
    PlayerPath = 'playerPath',
    TurnUpdate = 'turnUpdate',
    NextTurn = 'nextTurn',
    GameOver = 'gameOver',
    NoMorePlayers = 'noMorePlayers',
    PlayerDisconnect = 'playerDisconnect',
}

export enum TimerEvents{
    StartTimer = 'start-timer',
    StopTimer = 'stop-timer',
    TimerUpdate = 'timer-update',
    TimerEnd = 'timer-end',
    ResetTimer = 'reset-timer',
}

export enum DebugEvents {
    ToggleDebug = 'debug',
}
