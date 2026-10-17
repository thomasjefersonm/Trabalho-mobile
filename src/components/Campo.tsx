import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { cores, raio } from '@/theme';

interface Props extends TextInputProps {
  rotulo: string;
}

export function Campo({ rotulo, style, ...resto }: Props) {
  return (
    <View style={styles.grupo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <TextInput
        placeholderTextColor={cores.texto.desabilitado}
        style={[styles.entrada, resto.multiline && styles.multilinha, style]}
        {...resto}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { gap: 6 },
  rotulo: { fontSize: 13, fontWeight: '500', color: cores.texto.secundario },
  entrada: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio.md,
    backgroundColor: cores.fundo.card,
    paddingHorizontal: 16,
    fontSize: 15,
    color: cores.texto.principal,
  },
  multilinha: { minHeight: 96, paddingTop: 14, textAlignVertical: 'top' },
});
