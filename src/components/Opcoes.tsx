import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cores, raio } from '@/theme';

interface Props<T extends string> {
  opcoes: readonly T[];
  valor: T | null;
  aoMudar: (v: T) => void;
  rotulo?: (v: T) => string;
  colunas?: number;
}

/** Grupo de opções selecionáveis (tipo de atendimento, datas, horários). */
export function Opcoes<T extends string>({ opcoes, valor, aoMudar, rotulo, colunas }: Props<T>) {
  return (
    <View style={[styles.linha, colunas ? styles.grade : null]}>
      {opcoes.map((op) => {
        const ativo = op === valor;
        return (
          <Pressable
            key={op}
            onPress={() => aoMudar(op)}
            accessibilityRole="button"
            accessibilityState={{ selected: ativo }}
            style={[
              styles.opcao,
              colunas ? { width: `${100 / colunas - 3}%` } : { flex: 1 },
              ativo && styles.ativa,
            ]}
          >
            <Text style={[styles.texto, ativo && styles.textoAtivo]}>{rotulo ? rotulo(op) : op}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 8 },
  grade: { flexWrap: 'wrap', rowGap: 10 },
  opcao: {
    paddingVertical: 12,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.fundo.card,
    alignItems: 'center',
  },
  ativa: { backgroundColor: cores.marca.primaria, borderColor: cores.marca.primaria },
  texto: { fontSize: 13, fontWeight: '600', color: cores.texto.secundario, textAlign: 'center' },
  textoAtivo: { color: cores.texto.inverso },
});
