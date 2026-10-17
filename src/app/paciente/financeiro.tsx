import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Selo, Tela } from '@/components';
import { pagamentos } from '@/data/mock';
import { cores, raio, texto } from '@/theme';
import { reais } from '@/utils/formatar';

export default function FinanceiroPaciente() {
  const pendente = pagamentos.find((p) => !p.pago);
  const pagos = pagamentos.filter((p) => p.pago);

  return (
    <Tela titulo="Financeiro" subtitulo="Pague suas sessões por PIX e acompanhe seu histórico.">
      {pendente ? (
        <Cartao>
          <Text style={texto.subtitulo}>{pendente.descricao}</Text>
          <View style={styles.pix}>
            <Ionicons name="qr-code-outline" size={64} color={cores.texto.principal} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.pixRotulo}>Pague com PIX</Text>
              <Text style={styles.pixValor}>{reais(pendente.valor)}</Text>
              <Text style={texto.legenda}>Escaneie o QR Code ou copie o código.</Text>
            </View>
          </View>
          {/* TODO (Entrega 3): gerar o código PIX pela API e copiar com expo-clipboard */}
          <Botao rotulo="Copiar código PIX" />
          <Botao rotulo="Vou pagar em dinheiro na sessão" variante="secundario" />
        </Cartao>
      ) : null}

      <Text style={texto.subtitulo}>Histórico de pagamentos</Text>
      {pagos.map((p) => (
        <Cartao key={p.id} style={styles.linha}>
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo}>{p.descricao}</Text>
            <Text style={texto.legenda}>{p.forma}</Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <Text style={styles.valor}>{reais(p.valor)}</Text>
            <Selo texto="Pago" fundo={cores.marca.suave} cor={cores.marca.escura} />
          </View>
        </Cartao>
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  pix: { flexDirection: 'row', gap: 14, padding: 14, borderRadius: raio.md, backgroundColor: cores.marca.fundoSuave, alignItems: 'center' },
  pixRotulo: { fontSize: 13, fontWeight: '600', color: cores.marca.escura },
  pixValor: { fontSize: 20, fontWeight: '700', color: cores.marca.escura },
  linha: { flexDirection: 'row', alignItems: 'center' },
  valor: { fontSize: 13, fontWeight: '700', color: cores.texto.principal },
});
