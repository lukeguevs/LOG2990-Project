import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { PlayerService } from '@app/services/player.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-player-name-selection',
    imports: [FormsModule],
    standalone: true,
    templateUrl: './player-name-selection.component.html',
    styleUrl: './player-name-selection.component.scss',
})
export class PlayerNameSelectionComponent implements OnInit, OnDestroy {
    @Input() isVisible: boolean = true;
    @Output() isVisibleChange = new EventEmitter<boolean>();
    backGround: string = 'assets/creation_cards_back_ground.png';
    username: string = '';
    id: string = '';
    private paramMapSubscription: Subscription;

    constructor(
        private route: ActivatedRoute,
        private playerService: PlayerService,
    ) {}

    ngOnInit() {
        this.paramMapSubscription = this.route.paramMap.subscribe((params) => {
            this.id = params.get('id') as string;
        });
    }

    ngOnDestroy() {
        if (this.paramMapSubscription) {
            this.paramMapSubscription.unsubscribe();
        }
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
        this.playerService.player.name = this.username;
        this.playerService.validateRoomId(1);
    }
}
