import { Injectable } from '@nestjs/common';

@Injectable()
export class MapsService {
    private editorData = {
        1: { id: 1, title: 'Editor 1', content: 'This is editor 1 content' },
        2: { id: 2, title: 'Editor 2', content: 'This is editor 2 content' },
    };

    findMapById(id: number) {
        return this.editorData[id] || null;
    }

    updateMap(id: number, newData: Partial<{ title: string; content: string }>) {
        if (!this.editorData[id]) return null;
        this.editorData[id] = { ...this.editorData[id], ...newData };
        return this.editorData[id];
    }

    deleteMap(id: number) {
        if (!this.editorData[id]) return false;
        delete this.editorData[id];
        return true;
    }

    addMap(id : number) {
        return id;
    }
}
