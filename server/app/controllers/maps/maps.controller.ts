import { Controller, Get, Put, Delete, Param, Body, NotFoundException, Patch, Post } from '@nestjs/common';
import { MapsService } from '@app/services/maps/maps.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('editor')
@Controller('editor')
export class MapsController {
    constructor(private readonly mapsService: MapsService) {}

    // GET /editor/:id
    @Get(':id')
    getMap(@Param('id') id: string) {
        const editor = this.mapsService.findMapById(+id);
        if (!editor) {
            throw new NotFoundException('Editor not found');
        }
        return editor;
    }

    // PUT /editor/:id
    @Put(':id')
    updateMap(@Param('id') id: string, @Body() newData: Partial<{ name: string; mode: string; grid: string[][] }>) {
        const updatedEditor = this.mapsService.updateMap(+id, newData);
        if (!updatedEditor) {
            throw new NotFoundException('Editor not found');
        }
        return updatedEditor;
    }

    @Post('/')
    addMap(@Body() newData: { name: string; mode: string; grid: string[][] }) {
        return this.mapsService.addMap(newData);
    }

    // DELETE /editor/:id
    @Delete(':id')
    deleteMap(@Param('id') id: string) {
        const deleted = this.mapsService.deleteMap(+id);
        if (!deleted) {
            throw new NotFoundException('Editor not found');
        }
        return { message: 'Map deleted successfully' };
    }
}
