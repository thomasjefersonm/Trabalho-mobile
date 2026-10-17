import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cores, espaco, texto } from '@/theme';

interface Props {
  titulo?: string;
  subtitulo?: string;
  acao?: ReactNode;
  children: ReactNode;
  fundo?: string;
}

/** Estrutura padrão das telas: área segura, cabeçalho e conteúdo com rolagem. */
export function Tela({ titulo, subtitulo, acao, children, fundo = cores.fundo.app }: Props) {
  return (
    <SafeAreaView edges={['top']} style={[styles.area, { backgroundColor: fundo }]}>
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        {titulo ? (
          <View style={styles.cabecalho}>
            <View style={{ flex: 1 }}>
              <Text style={texto.titulo}>{titulo}</Text>
              {subtitulo ? <Text style={[texto.corpo, styles.sub]}>{subtitulo}</Text> : null}
            </View>
            {acao}
          </View>
        ) : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1 },
  conteudo: { padding: espaco.xl, gap: espaco.lg, paddingBottom: espaco.xxl * 2 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espaco.md },
  sub: { marginTop: 4, color: cores.texto.suave },
});
