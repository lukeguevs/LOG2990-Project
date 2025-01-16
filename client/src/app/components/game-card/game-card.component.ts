import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-game-card',
  templateUrl: './game-card.component.html',
  styleUrls: ['./game-card.component.css']
})

export class GameCardComponent {
  @Input() imageUrl: string = '';
  @Input() name: string = '';
  @Input() size: string = '';
  @Input() lastModified: string = '';

  @Output() edit = new EventEmitter<void>();
  @Output() hide = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();

  onEdit() {
    alert('Edit button clicked');
  }

  onHide() {
    alert('Hide button clicked');
  }

  onDelete() {
    alert('Delete button clicked');
  }
}
