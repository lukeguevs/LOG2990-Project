import html2canvasModule from 'html2canvas';
export class Html2CanvasWrapper {
    static html2canvas = html2canvasModule;
}

export class Window {
    static reload(): void {
        window.location.reload();
    }
}
