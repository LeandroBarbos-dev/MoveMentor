import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CadDadosPage } from './cad-dados.page';

const routes: Routes = [
  {
    path: '',
    component: CadDadosPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CadDadosPageRoutingModule {}
