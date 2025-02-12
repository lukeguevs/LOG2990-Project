import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute} from '@angular/router';

@Component({
    selector: 'app-player-name-selection',
    imports: [FormsModule],
    standalone: true,
    templateUrl: './player-name-selection.component.html',
    styleUrl: './player-name-selection.component.scss',
})
export class PlayerNameSelectionComponent implements OnInit {
    @Input() isVisible: boolean = true;
    @Output() isVisibleChange = new EventEmitter<boolean>();
    backGround: string = 'assets/creation_cards_bg.png';
    username: string = '';
    id: string = '';
    constructor(private router: Router, private route: ActivatedRoute) {}

    ngOnInit() {
        this.route.paramMap.subscribe(params => {
            this.id = params.get('id') as string;
        });
    }

    validateUsername(): boolean {
        if (this.username.trim()) {
            return true;
        }
        return false;
    }

    xButtonClick() {
        this.isVisible = false;
        this.isVisibleChange.emit(this.isVisible);
    }
    validateButtonClick() {
        this.isVisible = false;
        this.isVisibleChange.emit(this.isVisible);
        this.router.navigate([`/loading/${this.id}`]);
    }
}
