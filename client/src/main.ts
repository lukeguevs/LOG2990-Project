import { provideHttpClient } from '@angular/common/http';
import { enableProdMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { Routes, provideRouter, withHashLocation } from '@angular/router';
import { ActiveGamePageComponent } from '@app/pages/active-game-page/active-game-page.component';
import { AdminPageComponent } from '@app/pages/admin-page/admin-page.component';
import { AppComponent } from '@app/pages/app/app.component';
import { EditorCreatorPageComponent } from '@app/pages/editor-creator-page/editor-creator-page.component';
import { EditorPageComponent } from '@app/pages/editor-page/editor-page.component';
import { EndPageComponent } from '@app/pages/end-page/end-page.component';
import { GameCreationPageComponent } from '@app/pages/game-creation-page/game-creation-page.component';
import { JoinPageComponent } from '@app/pages/join-page/join-page.component';
import { LoadingPageComponent } from '@app/pages/loading-page/loading-page.component';
import { MainPageComponent } from '@app/pages/main-page/main-page.component';
import { StatsPageComponent } from '@app/pages/stats-page/stats-page.component';
import { environment } from './environments/environment';


if (environment.production) {
    enableProdMode();
}

const routes: Routes = [
    { path: '', redirectTo: '/home', pathMatch: 'full' },
    { path: 'home', component: MainPageComponent },
    { path: 'game-creation', component: GameCreationPageComponent },
    { path: 'loading/:id', component: LoadingPageComponent },
    { path: 'admin', component: AdminPageComponent },
    { path: 'settings-editor', component: EditorCreatorPageComponent },
    { path: 'map-editor', component: EditorPageComponent },
    { path: 'stats', component: StatsPageComponent },
    { path: 'join', component: JoinPageComponent },
    { path: 'stats', component: StatsPageComponent },
    { path: 'game', component: ActiveGamePageComponent},
    { path: 'end', component: EndPageComponent},
    { path: '**', redirectTo: '/home' },
];

bootstrapApplication(AppComponent, {
    providers: [provideHttpClient(), provideRouter(routes, withHashLocation()), provideAnimations()],
});
