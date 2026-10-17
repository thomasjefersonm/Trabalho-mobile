import { StyleSheet, Text, View } from 'react-native';

import { cores, raio } from '@/theme';
import type { StatusAgendamento } from '@/types';

const ESTILO: Record<StatusAgendamento, { fundo: string; texto: string }> = {
  Confirmado: { fundo: cores.marca.suave, texto: cores.marca.escura },
  Pendente: { fundo: cores.alerta.fundo, texto: cores.alerta.texto },
  Cancelado: { fundo: cores.erro.fundo, texto: cores.erro.texto },
  Realizado: { fundo: cores.fundo.app, texto: cores.texto.secundario },
};

/** Selo de status do agendamento (mesmo componente "Chip de Status" do Figma). */
export function SeloStatus({ status }: { status: StatusAgendamento }) {
  const e = ESTILO[status];
  return <Selo texto={status} fundo={e.fundo} cor={e.texto} />;
}

export function Selo({ texto, fundo, cor }: { texto: string; fundo: string; cor: string }) {
  return (
    <View style={[styles.selo, { backgroundColor: fundo }]}>
      <Text style={[styles.texto, { color: cor }]}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  selo: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: raio.pill, alignSelf: 'flex-start' },
  texto: { fontSize: 11, fontWeight: '600' },
});
