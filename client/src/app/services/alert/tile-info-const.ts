import { TileTypes } from '@common/enums';
import { TILE_COST } from '@common/constants';

export const TILE_INFO: Record<TileTypes, string> = {
    [TileTypes.WATER]: `Tuile: ${TileTypes.WATER} \nCoût: ${TILE_COST.get(TileTypes.WATER)} \nRalentit le déplacement`,
    [TileTypes.ICE]: `Tuile: ${TileTypes.ICE} \nCoût: ${TILE_COST.get(
        TileTypes.ICE,
    )} \nTerrain glissant, aucun coût de déplacement, mais malus de -2 à défense et attaque`,
    [TileTypes.DOOR]: `Tuile: ${TileTypes.DOOR} \nCoût: ${TILE_COST.get(TileTypes.DOOR)} \nPorte ouvrable et présentement non traversable`,
    [TileTypes.OPENED_DOOR]: `Tuile: ${TileTypes.OPENED_DOOR} \nCoût: ${TILE_COST.get(TileTypes.OPENED_DOOR)} \nPorte fermable`,
    [TileTypes.WALL]: `Tuile: ${TileTypes.WALL}  \nTuile non traversable`,
    [TileTypes.DEFAULT]: `Tuile: ${TileTypes.WATER} \nCoût: ${TILE_COST.get(TileTypes.WATER)} \nTuile de base`,
} as const;
