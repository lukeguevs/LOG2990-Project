import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';
import { Document } from 'mongoose';

export type GameDocument = Game & Document;

class Tile {
  @ApiProperty()
  @Prop()
  name: string;

  @ApiProperty()
  @Prop()
  weight: number;

  @ApiProperty()
  @Prop({ default: null })
  status?: string;

  @ApiProperty()
  @Prop({ default: null })
  imageUrl?: string;
}

class Item {
  @ApiProperty()
  @Prop()
  name: string;

  @ApiProperty()
  @Prop()
  description: string;
}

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
  GridSize: string; 

  @ApiProperty()
  @Prop({ type: [[BoardCell]], required: true }) 
  Board: BoardCell[][];

  @ApiProperty()
  _id?: string;
}

export const GameSchema = SchemaFactory.createForClass(Game);

