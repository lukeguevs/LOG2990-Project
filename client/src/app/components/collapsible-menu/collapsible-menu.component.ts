import { CommonModule } from '@angular/common';
import { Component, ElementRef, Input, SimpleChanges, ViewChild, ChangeDetectorRef, AfterViewInit, OnChanges, AfterViewChecked } from '@angular/core';

@Component({
  selector: 'app-collapsible-menu',
  templateUrl: './collapsible-menu.component.html',
  styleUrls: ['./collapsible-menu.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class CollapsibleMenuComponent implements AfterViewInit, OnChanges, AfterViewChecked {
  @Input() label: string = '';
  @Input() games: any[] = [];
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

      if (this.isMenuOpen) {
        menuElement.style.height = `${menuElement.scrollHeight}px`;
      } else {
        menuElement.style.height = '0';
      }
    }
  }
}