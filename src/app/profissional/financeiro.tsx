import { StyleSheet, Text, View } from 'react-native';

import { Cartao, Selo, Tela } from '@/components';
import { pagamentos } from '@/data/mock';
import { cores, raio, texto } from '@/theme';
import { reais } from '@/utils/formatar';

export default function FinanceiroProfissional() {
  const recebido = pagamentos.filter((p) => p.pago).reduce((s, p) => s + p.valor, 0);
  const aReceber = pagamentos.filter((p) => !p.pago).reduce((s, p) => s + p.valor, 0);

  // TODO (Entrega 3): GET /api/financeiro e /api/relatorios
  return (
    <Tela titulo="Financeiro" subtitulo="Resumo do mês">
      <View style={styles.resumo}>
        <Text style={styles.rotulo}>Recebido no mês</Text>
        <Text style={styles.valor}>{reais(recebido)}</Text>
        <Text style={styles.rotulo}>A receber: {reais(aReceber)}</Text>
      </View>
      <Text style={texto.subtitulo}>Pagamentos recentes</Text>
      {pagamentos.map((p) => (
        <Cartao key={p.id} style={styles.linha}>
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo}>{p.descricao}</Text>
            <Text style={texto.legenda}>{p.forma}</Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <Text style={{ fontWeight: '700', color: cores.texto.principal }}>{reais(p.valor)}</Text>
            {p.pago ? (
              <Selo texto="Pago" fundo={cores.marca.suave} cor={cores.marca.escura} />
            ) : (
              <Selo texto="Aguardando" fundo={cores.alerta.fundo} cor={cores.alerta.texto} />
            )}
          </View>
        </Cartao>
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  resumo: { backgroundColor: cores.marca.primaria, borderRadius: raio.xl, padding: 20, gap: 6 },
  rotulo: { fontSize: 12, color: cores.marca.suave },
  valor: { fontSize: 28, fontWeight: '700', color: cores.texto.inverso },
  linha: { flexDirection: 'row', alignItems: 'center' },
});
