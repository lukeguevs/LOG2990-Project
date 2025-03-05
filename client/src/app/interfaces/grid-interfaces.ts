export interface Coords {
    row: number;
    col: number;
}
export interface DragStartEvent {
    event: DragEvent;
    coords: Coords;
    item: string;
    description: string;
}
