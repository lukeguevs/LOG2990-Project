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
}
