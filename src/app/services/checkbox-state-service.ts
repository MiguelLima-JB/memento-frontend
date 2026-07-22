import { effect, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CheckboxStateService {
  // constante que nunca pode ter o valor alterado
  private readonly chave = 'checkbox-state';

  // variavel onde só o próprio service pode alterar (private) que recebe um objeto (record) com a chave sendo do tipo string e o valor do tipo boolean. O valor inicial vai vir do metodo load.
  private stateSignal = signal<Record<number, boolean>>(this.load());

  // variavel pública que recebe o valor do stateSignal, permitindo só a leitura do valor por outras classes.
  state = this.stateSignal.asReadonly();

  constructor() {
    // sempre que o estado mudar, persiste automaticamente
    effect(() => {
      localStorage.setItem(this.chave, JSON.stringify(this.stateSignal()));
    });
  }

  // verifica os checkbox que já estão checked e retorna true se existir uma propriedade com o id do parametro dentro do objeto stateSignal, caso contrário retorna false.
  isChecked(id: number): boolean {
    console.log('id:', id, 'tipo:', typeof id);
    return this.stateSignal()[id] ?? false;
  }

  // salva o estado checked em um novo objeto copiando as chaves e valores do objeto antigo.
  setChecked(id: number, checked: boolean): void {
    this.stateSignal.update((state) => ({
      ...state,
      [id]: checked,
    }));
  }

  // metodo acessado somente pelo service que carrega os dados salvos no localStorage do navegador. Caso exista dados salvos, esses dados são convertido de string para javascript e retornado, se não existir dados nesse localStorage, o objeto a ser retornado será vazio.
  private load(): Record<number, boolean> {
    const data = localStorage.getItem(this.chave);
    return data ? JSON.parse(data) : {};
  }

  // metodo para pegar o total de checkboxes marcados
  totalChecked() {
    return Object.values(this.stateSignal()).filter((v) => v).length;
  }
}
