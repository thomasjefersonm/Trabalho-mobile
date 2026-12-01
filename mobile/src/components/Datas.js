import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { cores, raio } from '../theme';
import { dia, diaDaSemana, mes } from '../utils/formatar';

/** Datas em fileira rolável (todas as datas disponíveis, sem limite). `datas`: ['2026-12-01', ...] */
export function Datas({ datas, valor, aoMudar }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fileira}>
      {datas.map((d) => {
        const ativo = d === valor;
        return (
          <Pressable key={d} onPress={() => aoMudar(d)} accessibilityRole="button" accessibilityState={{ selected: ativo }} style={[styles.data, ativo && styles.ativa]}>
            <Text style={[styles.semana, ativo && styles.claro]}>{diaDaSemana(d)}</Text>
            <Text style={[styles.dia, ativo && styles.claro]}>{dia(d)}</Text>
            <Text style={[styles.mes, ativo && styles.claro]}>{mes(d)}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fileira: { gap: 8, paddingVertical: 2 },
  data: { width: 64, paddingVertical: 10, borderRadius: raio.md, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.fundo.card, alignItems: 'center' },
  ativa: { backgroundColor: cores.marca.primaria, borderColor: cores.marca.primaria },
  semana: { fontSize: 11, fontWeight: '600', color: cores.texto.suave },
  dia: { fontSize: 20, fontWeight: '700', color: cores.texto.principal },
  mes: { fontSize: 11, fontWeight: '600', color: cores.texto.suave },
  claro: { color: '#fff' },
});
