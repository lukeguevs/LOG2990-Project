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
    PlayerPath = 'playerPath',
    TurnUpdate = 'turnUpdate',
    NextTurn = 'nextTurn',
    GameOver = 'gameOver',
    NoMorePlayers = 'noMorePlayers',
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
