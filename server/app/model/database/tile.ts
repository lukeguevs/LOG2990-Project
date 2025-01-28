import { Prop, Schema } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';

@Schema()
export class Tile {
    @ApiProperty()
    @Prop({ default: '' })
    name: string;
}
