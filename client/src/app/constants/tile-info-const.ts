import { TileTypes } from '@common/enums';
import { TILE_COST } from '@common/constants';

export const TILE_INFO: Record<TileTypes, string> = {
    [TileTypes.Water]: `\nTuile: \n${TileTypes.Water}\n\nCoût: ${TILE_COST.get(TileTypes.Water)}\n\nRalentit le déplacement\n`,
    [TileTypes.Ice]: `\nTuile: \n${TileTypes.Ice}\n\nCoût: ${TILE_COST.get(
        TileTypes.Ice,
    )} \n\nTerrain glissant, aucun coût de déplacement, mais malus de -2 à défense et attaque\n`,
    [TileTypes.Door]: `\nTuile: \n${TileTypes.Door}\n\nPorte ouvrable et présentement non traversable\n`,
    [TileTypes.OpenedDoor]: `\nTuile: \n${TileTypes.OpenedDoor}\n\nCoût: ${TILE_COST.get(TileTypes.OpenedDoor)} \n\nPorte fermable\n`,
    [TileTypes.Wall]: `\nTuile: \n${TileTypes.Wall}\n\nTuile non traversable\n`,
    [TileTypes.Default]: `\nTuile: \n\nTuile de base\n\nCoût: ${TILE_COST.get(TileTypes.Default)}\n`,
} as const;
