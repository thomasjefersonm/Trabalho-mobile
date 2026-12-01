import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { cores, raio, texto } from '../theme';

import { Botao } from './Botao';

export function Carregando() {
  return (
    <View style={styles.centro}>
      <ActivityIndicator size="large" color={cores.marca.primaria} />
    </View>
  );
}

export function Vazio({ mensagem, icone = 'leaf-outline' }) {
  return (
    <View style={styles.centro}>
      <Ionicons name={icone} size={34} color={cores.texto.desabilitado} />
      <Text style={[texto.corpo, { textAlign: 'center' }]}>{mensagem}</Text>
    </View>
  );
}

export function ErroCarregar({ mensagem, aoTentar }) {
  return (
    <View style={styles.erro}>
      <Text style={styles.erroTexto}>{mensagem}</Text>
      {aoTentar ? <Botao rotulo="Tentar novamente" variante="secundario" onPress={aoTentar} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: 'center', gap: 10, paddingVertical: 28 },
  erro: { gap: 10, padding: 14, borderRadius: raio.md, backgroundColor: cores.erro.fundo },
  erroTexto: { color: cores.erro.texto, fontSize: 13, lineHeight: 19 },
});
