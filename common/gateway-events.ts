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
    PlayerNextPosition = 'playerNextPosition',
    PlayerStartedMoving = 'playerStartedMoving',
    PlayerStoppedMoving = 'PlayerStoppedMoving',
    TurnUpdate = 'turnUpdate',
    NextTurn = 'nextTurn',
    GameOver = 'gameOver',
    NoMorePlayers = 'noMorePlayers',
    PlayerDisconnect = 'playerDisconnect',
    ToggledDoor = "toggledDoor",
    DoorUpdate = 'doorUpdated',
    CombatWin = 'combatWin',
    FetchStats = 'fetchStats',
    GameEnded = 'gameEnded',
}

export enum ChatEvents{
    SendMessage = 'sendMessage',
    GiveMessages = 'GiveMessages',
    RetrieveMessages = 'RetrieveMessages',
    ReceiveMessage = 'receiveMessage'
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
