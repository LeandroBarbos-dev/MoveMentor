import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ExercicioInfoPage } from './exercicio-info.page';

const routes: Routes = [
  {
    path: '',
    component: ExercicioInfoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ExercicioInfoPageRoutingModule {}
