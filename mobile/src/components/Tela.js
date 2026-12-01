import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cores, espaco, texto } from '../theme';

/**
 * Estrutura padrão das telas: área segura, cabeçalho e conteúdo com rolagem.
 *  - voltar: mostra a seta de voltar (telas empilhadas)
 *  - aoAtualizar / atualizando: puxar para atualizar
 */
export function Tela({ titulo, subtitulo, acao, children, fundo = cores.fundo.app, voltar, aoAtualizar, atualizando }) {
  const navigation = useNavigation();
  return (
    <SafeAreaView edges={['top']} style={[styles.area, { backgroundColor: fundo }]}>
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
        refreshControl={aoAtualizar ? <RefreshControl refreshing={!!atualizando} onRefresh={aoAtualizar} tintColor={cores.marca.primaria} /> : undefined}
      >
        {voltar ? (
          <Pressable onPress={() => navigation.goBack()} style={styles.voltar} accessibilityRole="button" accessibilityLabel="Voltar">
            <Ionicons name="chevron-back" size={20} color={cores.marca.primaria} />
            <Text style={styles.voltarTexto}>Voltar</Text>
          </Pressable>
        ) : null}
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
  voltar: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginLeft: -6 },
  voltarTexto: { fontSize: 15, fontWeight: '600', color: cores.marca.primaria },
});
