import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Tela } from '@/components';
import { solicitacoes as iniciais } from '@/data/mock';
import { cores, raio, texto } from '@/theme';

export default function Solicitacoes() {
  const [lista, setLista] = useState(iniciais);

  // TODO (Entrega 3): POST /api/agendamentos/:id/confirmar e POST /api/solicitacoes/:id/responder
  const remover = (id: number) => setLista((l) => l.filter((s) => s.id !== id));

  return (
    <Tela titulo="Solicitações" subtitulo={`${lista.length} pedidos aguardando sua análise.`}>
      {lista.map((s) => (
        <Cartao key={s.id}>
          <Text style={texto.subtitulo}>{s.paciente}</Text>
          <Text style={texto.legenda}>
            {s.tipo} · {s.data.split('-').reverse().slice(0, 2).join('/')} · {s.hora}
          </Text>
          <View style={styles.obs}>
            <Text style={texto.corpo}>{s.observacao}</Text>
          </View>
          <View style={styles.acoes}>
            <View style={{ flex: 1 }}>
              <Botao rotulo="Aprovar" onPress={() => remover(s.id)} />
            </View>
            <View style={{ flex: 1 }}>
              <Botao rotulo="Pedir info" variante="secundario" />
            </View>
          </View>
        </Cartao>
      ))}
      {lista.length === 0 ? <Text style={[texto.corpo, { textAlign: 'center' }]}>Nenhuma solicitação pendente.</Text> : null}
    </Tela>
  );
}

const styles = StyleSheet.create({
  obs: { backgroundColor: cores.fundo.app, borderRadius: raio.sm, padding: 12 },
  acoes: { flexDirection: 'row', gap: 8 },
});
