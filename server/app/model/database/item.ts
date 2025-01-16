import { Prop, Schema } from '@nestjs/mongoose';
import { ApiProperty } from '@nestjs/swagger';

@Schema()
export class Item {
    @ApiProperty()
    @Prop()
    name: string;

    @ApiProperty()
    @Prop()
    description: string;
}
