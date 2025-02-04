import { provideHttpClient } from '@angular/common/http';
import { enableProdMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { Routes, provideRouter, withHashLocation } from '@angular/router';
import { AdminPageComponent } from '@app/pages/admin-page/admin-page.component';
import { AppComponent } from '@app/pages/app/app.component';
import { EditorCreatorPageComponent } from '@app/pages/editor-creator-page/editor-creator-page.component';
import { EditorPageComponent } from '@app/pages/editor-page/editor-page.component';
import { GameCreationPageComponent } from '@app/pages/game-creation-page/game-creation-page.component';
import { GamePageComponent } from '@app/pages/game-page/game-page.component';
import {CharacterSelectionPageComponent} from '@app/pages/character-selection-page/character-selection-page.component';
import { LoadingPageComponent } from '@app/pages/loading-page/loading-page.component';
import { MainPageComponent } from '@app/pages/main-page/main-page.component';
import { MaterialPageComponent } from '@app/pages/material-page/material-page.component';
import { environment } from './environments/environment';

if (environment.production) {
    enableProdMode();
}

const routes: Routes = [
    { path: '', redirectTo: '/home', pathMatch: 'full' },
    { path: 'home', component: MainPageComponent },
    { path: 'game-creation', component: GameCreationPageComponent },
    { path: 'character-selection', component: CharacterSelectionPageComponent },
    { path: 'loading', component: LoadingPageComponent },
    { path: 'admin', component: AdminPageComponent },
    { path: 'game', component: GamePageComponent },
    { path: 'settings-editor', component: EditorCreatorPageComponent },
    { path: 'map-editor', component: EditorPageComponent },
    { path: 'material', component: MaterialPageComponent },
    { path: '**', redirectTo: '/home' },
];

bootstrapApplication(AppComponent, {
    providers: [provideHttpClient(), provideRouter(routes, withHashLocation()), provideAnimations()],
});
