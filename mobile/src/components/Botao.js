import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { cores, raio } from '../theme';

// variante: 'primario' | 'secundario' | 'texto' | 'perigo'
export function Botao({ rotulo, onPress, variante = 'primario', carregando, desabilitado }) {
  const inativo = desabilitado || carregando;
  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      accessibilityRole="button"
      style={({ pressed }) => [styles.base, styles[variante], (pressed || inativo) && { opacity: 0.7 }]}
    >
      {carregando ? (
        <ActivityIndicator color={variante === 'primario' ? cores.texto.inverso : cores.marca.primaria} />
      ) : (
        <Text style={[styles.rotulo, variante === 'primario' ? styles.rotuloClaro : variante === 'perigo' ? styles.rotuloPerigo : styles.rotuloMarca]}>
          {rotulo}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { height: 52, borderRadius: raio.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  primario: { backgroundColor: cores.marca.primaria },
  secundario: { backgroundColor: cores.marca.fundoSuave, borderWidth: 1, borderColor: cores.marca.suave },
  texto: { backgroundColor: 'transparent' },
  perigo: { backgroundColor: cores.erro.fundo, borderWidth: 1, borderColor: cores.erro.texto },
  rotulo: { fontSize: 15, fontWeight: '600' },
  rotuloClaro: { color: cores.texto.inverso },
  rotuloMarca: { color: cores.marca.primaria },
  rotuloPerigo: { color: cores.erro.texto },
});
