import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-collapsible-menu',
    templateUrl: './collapsible-menu.component.html',
    styleUrls: ['./collapsible-menu.component.scss'],
    standalone: true,
    imports: [CommonModule],
  })
  
  export class CollapsibleMenuComponent {
    @Input() label: string;

    isMenuOpen: boolean = false;
  
    toggleMenu() {
      this.isMenuOpen = !this.isMenuOpen;
    }
  }