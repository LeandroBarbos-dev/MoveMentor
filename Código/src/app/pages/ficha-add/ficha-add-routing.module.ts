import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { FichaAddPage } from './ficha-add.page';

const routes: Routes = [
  {
    path: '',
    component: FichaAddPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FichaAddPageRoutingModule {}
