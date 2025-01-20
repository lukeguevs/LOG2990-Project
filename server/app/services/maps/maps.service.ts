import { Injectable } from '@nestjs/common';

@Injectable()
export class MapsService {
    private editorData = {
        1: { id: 1, name: 'Editor 1', mode: 'Classic', grid: [] },
        2: { id: 2, name: 'Editor 2', mode: 'Adventure', grid: [] },
    };

    findMapById(id: number) {
        return this.editorData[id] || null;
    }

    updateMap(id: number, newData: Partial<{ name: string; mode: string; grid: string[][] }>) {
        if (!this.editorData[id]) return null;
        this.editorData[id] = { ...this.editorData[id], ...newData };
        return this.editorData[id];
    }

    deleteMap(id: number) {
        if (!this.editorData[id]) return false;
        delete this.editorData[id];
        return true;
    }

    addMap(newMap: { name: string; mode: string; grid: string[][] }) {
        // Check if a map with the same name already exists
        for (const id in this.editorData) {
            if (this.editorData[id].name === newMap.name) {
                return parseInt(id, 10);
            }
        }

        // Find a new unique ID
        const newId = Math.max(...Object.keys(this.editorData).map(Number)) + 1;

        // Add the new map
        this.editorData[newId] = newMap;

        return newId; // Return the new ID
    }
}
