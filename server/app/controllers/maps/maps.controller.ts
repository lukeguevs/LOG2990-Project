import { Controller, Get, Put, Delete, Param, Body, NotFoundException, Post } from '@nestjs/common';
import { MapsService } from '@app/services/maps/maps.service';

@Controller('editor')
export class MapsController {
    constructor(private readonly mapsService: MapsService) {}

    @Get(':id')
    getMap(@Param('id') id: string) {
        const editor = this.mapsService.findMapById(+id);
        if (!editor) {
            throw new NotFoundException('Editor not found');
        }
        return editor;
    }

    @Put(':id')
    updateMap(
        @Param('id') id: string,
        @Body() data: Partial<{ name: string; description: string; grid: string[][] }>
    ) {
        const updatedEditor = this.mapsService.updateMap(+id, data);
        if (!updatedEditor) {
            throw new NotFoundException('Editor not found');
        }
        return updatedEditor;
    }

    @Post('/')
    addMap(@Body() newData: { mode: string; grid: string[][] }) {
        return this.mapsService.addMap(newData);
    }

    @Delete(':id')
    deleteMap(@Param('id') id: string) {
        const deleted = this.mapsService.deleteMap(+id);
        if (!deleted) {
            throw new NotFoundException('Editor not found');
        }
        return { message: 'Map deleted successfully' };
    }
}
