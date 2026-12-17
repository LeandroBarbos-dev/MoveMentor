import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FichaAddPage } from './ficha-add.page';

describe('FichaAddPage', () => {
  let component: FichaAddPage;
  let fixture: ComponentFixture<FichaAddPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(FichaAddPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
