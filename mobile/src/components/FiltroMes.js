import { Opcoes } from './Opcoes';

const NOMES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

/** Rótulos "Todos" + últimos 6 meses e o valor aaaa-mm correspondente. */
export function listarMeses() {
  const base = new Date();
  const meses = [{ rotulo: 'Todos', valor: '' }];
  for (let i = 0; i < 6; i++) {
    const d = new Date(base.getFullYear(), base.getMonth() - i, 1);
    const valor = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    meses.push({ rotulo: `${NOMES[d.getMonth()]}/${String(d.getFullYear()).slice(2)}`, valor });
  }
  return meses;
}

/** Devolve o aaaa-mm escolhido ('' = todos) a partir do rótulo. */
export const valorDoMes = (rotulo) => listarMeses().find((m) => m.rotulo === rotulo)?.valor || '';

/** Filtro por mês (igual ao filtro mês/ano do sistema web). */
export function FiltroMes({ valor, aoMudar }) {
  return <Opcoes opcoes={listarMeses().map((m) => m.rotulo)} valor={valor} aoMudar={aoMudar} colunas={4} />;
}
