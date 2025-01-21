import { Injectable } from '@nestjs/common';

@Injectable()
export class MapsService {
    private editorData = {
        1: { id: 1, name: 'Editor 1', mode: 'Classic', grid: [], description: 'description' },
    };

    findMapById(id: number) {
        return this.editorData[id] || null;
    }

    updateMap(id: number, data: Partial<{ name: string; description: string; grid: string[][] }>) {
        if (!this.editorData[id]) return null;
        if (data.grid !== undefined) {
            this.editorData[id].grid = data.grid;
        }
        if (data.description !== undefined) {
            this.editorData[id].description = data.description;
        }
        if (data.name !== undefined) {
            this.editorData[id].name = data.name;
        }
        return this.editorData[id];
    }

    deleteMap(id: number) {
        if (!this.editorData[id]) return false;
        delete this.editorData[id];
        return true;
    }

    addMap(newMap: { mode: string; grid: string[][] }) {
        const newId = Math.max(...Object.keys(this.editorData).map(Number)) + 1;
        this.editorData[newId] = newMap;

        return newId;
    }
}
