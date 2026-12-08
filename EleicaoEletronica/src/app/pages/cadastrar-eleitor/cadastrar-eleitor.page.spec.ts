import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CadastrarEleitorPage } from './cadastrar-eleitor.page';

describe('CadastrarEleitorPage', () => {
  let component: CadastrarEleitorPage;
  let fixture: ComponentFixture<CadastrarEleitorPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CadastrarEleitorPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
