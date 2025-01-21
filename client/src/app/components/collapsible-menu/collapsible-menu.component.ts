import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, SimpleChanges, ViewChild } from '@angular/core';

@Component({
    selector: 'app-collapsible-menu',
    templateUrl: './collapsible-menu.component.html',
    styleUrls: ['./collapsible-menu.component.scss'],
    standalone: true,
    imports: [CommonModule],
  })
  
  export class CollapsibleMenuComponent {
    @Input() label: string;
    @Input() games: any[] = [];
    @ViewChild('menu', { static: false }) menu: ElementRef | undefined;

    isMenuOpen: boolean = false;
    gameCount = 0;
    
    ngOnChanges(changes: SimpleChanges) {
      if (changes['games']) {
        this.gameCount = this.games.length;
        this.setHeight();
      }
    }

    toggleMenu() {
      this.isMenuOpen = !this.isMenuOpen;
      this.setHeight();
    }

    ngAfterViewInit() {
      if (this.menu) {
        this.setHeight();
      }
    }

    setHeight() {
      if (this.menu) {
        const menuElement = this.menu.nativeElement;
        if (this.isMenuOpen) {
          menuElement.style.height = `${menuElement.scrollHeight}px`;
        } else {
          menuElement.style.height = '0';
        }
      }
    }
  }