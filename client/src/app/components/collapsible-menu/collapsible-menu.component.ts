import { CommonModule } from '@angular/common';
import { AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { Game } from '@app/classes/game-type';

@Component({
    selector: 'app-collapsible-menu',
    templateUrl: './collapsible-menu.component.html',
    styleUrls: ['./collapsible-menu.component.scss'],
    standalone: true,
    imports: [CommonModule],
})
export class CollapsibleMenuComponent implements AfterViewInit, OnChanges, AfterViewChecked {
    @Input() label: string = '';
    @Input() games: Game[] = [];
    @ViewChild('menu') menu: ElementRef | undefined;

    isMenuOpen: boolean = false;
    gameCount: number = 0;

    constructor(private cdRef: ChangeDetectorRef) {}

    ngOnChanges(changes: SimpleChanges) {
        if (changes['games']) {
            this.gameCount = this.games.length;
            this.updateMenuHeight();
        }
    }

    ngAfterViewInit() {
        this.updateMenuHeight();
    }

    ngAfterViewChecked() {
        this.updateMenuHeight();
    }

    toggleMenu() {
        this.isMenuOpen = !this.isMenuOpen;
        this.updateMenuHeight();
    }

    private updateMenuHeight() {
        if (this.menu) {
            const menuElement = this.menu.nativeElement;

            this.cdRef.detectChanges();

            const cardHeight = 125;

            if (this.isMenuOpen) {
                const newHeight = Math.max(this.games.length * cardHeight, cardHeight);
                menuElement.style.height = `${newHeight}px`;
            } else {
                menuElement.style.height = '0';
            }
        }
    }
}
