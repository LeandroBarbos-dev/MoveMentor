import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { FichaAddPageRoutingModule } from './ficha-add-routing.module';

import { FichaAddPage } from './ficha-add.page';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FichaAddPageRoutingModule,
    ReactiveFormsModule
  ],
  declarations: [FichaAddPage]
})
export class FichaAddPageModule {}
