import { Item } from '@app/model/database/item';
import { Tile } from '@app/model/database/tile';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { Document } from 'mongoose';

export type GameDocument = Game & Document;

class BoardCell {
    @ApiProperty({ type: () => Tile, nullable: true })
    @Prop({ type: Tile, default: null })
    tile?: Tile;

    @ApiProperty({ type: () => Item, nullable: true })
    @Prop({ type: Item, default: null })
    item?: Item;
}

@Schema()
export class Game {
    @ApiProperty()
    @Prop({ required: true, unique: true })
    name: string;

    @ApiProperty()
    @Prop({ required: true })
    description: string;

    @ApiProperty()
    @Prop({ required: true })
    gameMode: string;

    @ApiProperty()
    @Prop({ default: false })
    isHidden?: boolean;

    @ApiProperty()
    @Prop({ required: true })
    gridSize: number;

    @ApiProperty()
    @Prop({ required: true })
    imagePayload: string;

    @ApiProperty()
    @Prop({ default: () => new Date().toISOString() })
    lastModified?: string;

    @ApiProperty()
    @Prop({ type: [[BoardCell]], required: true })
    board: BoardCell[][];

    @ApiProperty()
    _id?: string;
}

export const gameSchema = SchemaFactory.createForClass(Game);
