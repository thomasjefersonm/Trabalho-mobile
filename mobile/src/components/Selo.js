import { StyleSheet, Text, View } from 'react-native';

import { cores, raio } from '../theme';
import { ehNegada, rotuloConsulta, rotuloStatus } from '../utils/formatar';

// Cores por status. Os nomes são os do banco; o rótulo mostrado é o do app (Agendado = Aguardando).
const ESTILO = {
  Confirmado: { fundo: cores.marca.suave, texto: cores.marca.escura },
  Pendente: { fundo: cores.alerta.fundo, texto: cores.alerta.texto },
  Agendado: { fundo: cores.alerta.fundo, texto: cores.alerta.texto },
  Cancelado: { fundo: cores.erro.fundo, texto: cores.erro.texto },
  Finalizado: { fundo: cores.fundo.app, texto: cores.texto.secundario },
};

/** Selo de status do agendamento (mesmo componente "Chip de Status" do Figma). */
export function SeloStatus({ status }) {
  const e = ESTILO[status] || ESTILO.Finalizado;
  return <Selo texto={rotuloStatus(status)} fundo={e.fundo} cor={e.texto} />;
}

/** Selo da consulta do ponto de vista do paciente (inclui "Negada"). */
export function SeloConsulta({ consulta }) {
  const e = ehNegada(consulta) ? ESTILO.Cancelado : ESTILO[consulta.status] || ESTILO.Finalizado;
  return <Selo texto={rotuloConsulta(consulta)} fundo={e.fundo} cor={e.texto} />;
}

export function Selo({ texto, fundo, cor }) {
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
