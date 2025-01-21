import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class TileDto {
    @ApiProperty()
    @IsString()
    name: string;
}
