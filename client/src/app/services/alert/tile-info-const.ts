import { TileTypes } from '@common/enums';
import { TILE_COST } from '@common/constants';

export const TILE_INFO: Record<TileTypes, string> = {
    [TileTypes.WATER]: `Tuile: \n${TileTypes.WATER} \nCoût: ${TILE_COST.get(TileTypes.WATER)} \nRalentit le déplacement\n`,
    [TileTypes.ICE]: `Tuile: \n${TileTypes.ICE} \nCoût: ${TILE_COST.get(
        TileTypes.ICE,
    )} \nTerrain glissant, aucun coût de déplacement, mais malus de -2 à défense et attaque\n`,
    [TileTypes.DOOR]: `Tuile: \n${TileTypes.DOOR} \nCoût: ${TILE_COST.get(TileTypes.DOOR)} \nPorte ouvrable et présentement non traversable\n`,
    [TileTypes.OPENED_DOOR]: `Tuile: \n${TileTypes.OPENED_DOOR} \nCoût: ${TILE_COST.get(TileTypes.OPENED_DOOR)} \nPorte fermable\n`,
    [TileTypes.WALL]: `Tuile: \n${TileTypes.WALL}  \nTuile non traversable\n`,
    [TileTypes.DEFAULT]: `Tuile: \nTuile de base\nCoût: ${TILE_COST.get(TileTypes.DEFAULT)}\n`,
} as const;
