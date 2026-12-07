import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CadastrarCandidatoPage } from './cadastrar-candidato.page';

describe('CadastrarCandidatoPage', () => {
  let component: CadastrarCandidatoPage;
  let fixture: ComponentFixture<CadastrarCandidatoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(CadastrarCandidatoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
