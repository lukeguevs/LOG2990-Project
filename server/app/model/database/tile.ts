import { Prop, Schema } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';

@Schema()
export class Tile {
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
