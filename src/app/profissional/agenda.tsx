import { StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, SeloStatus, Tela } from '@/components';
import { agendaHoje } from '@/data/mock';
import { cores, texto } from '@/theme';

export default function Agenda() {
  // TODO (Entrega 3): GET /api/agendamentos/agenda/calendario e POST /api/agendamentos/disponibilidade
  return (
    <Tela titulo="Agenda" subtitulo="Libere horários e acompanhe a semana.">
      {agendaHoje.map((a) => (
        <View key={a.id} style={styles.linha}>
          <Text style={styles.hora}>{a.hora}</Text>
          <Cartao style={styles.slot}>
            <Text style={texto.subtitulo}>{a.paciente}</Text>
            <Text style={texto.legenda}>{a.tipo}</Text>
            <SeloStatus status={a.status} />
          </Cartao>
        </View>
      ))}
      <Botao rotulo="+ Liberar novos horários" />
    </Tela>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hora: { width: 48, fontSize: 13, fontWeight: '600', color: cores.texto.secundario },
  slot: { flex: 1 },
});
