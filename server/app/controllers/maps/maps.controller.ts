import { Controller, Get, Put, Delete, Param, Body, NotFoundException, Patch } from '@nestjs/common';
import { MapsService } from '@app/services/maps/maps.service';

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
    @Patch(':id')
    updateMap(@Param('id') id: string, @Body() newData: { title?: string; content?: string }) {
        const updatedEditor = this.mapsService.updateMap(+id, newData);
        if (!updatedEditor) {
            throw new NotFoundException('Editor not found');
        }
        return updatedEditor;
    }

    @Put('id')
    addMap(@Param('id') id: string) {
        const updatedMaps = this.mapsService.addMap(+id);
        return updatedMaps;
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
