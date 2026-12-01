import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { abrirDocumento, ehImagem } from '../services/arquivos';
import { cores, espaco } from '../theme';

/**
 * Abre documentos enviados pelo paciente:
 *  - imagem → visualizador dentro do app (tela cheia, com botão para compartilhar/salvar);
 *  - PDF e outros → baixa e abre no leitor do celular (menu de compartilhar do Android).
 * Uso:  const { abrir, abrindo, visualizador } = useVisualizador();
 *       abrir(doc, baixarDocumento)   e   {visualizador} em qualquer lugar do JSX.
 */
export function useVisualizador() {
  const [aberto, setAberto] = useState(null);
  const [abrindo, setAbrindo] = useState(null);

  async function abrir(doc, baixar) {
    setAbrindo(doc.id_documento);
    try {
      const completo = await baixar(doc.id_documento);
      if (!completo?.conteudo_base64) throw new Error('Este documento não tem conteúdo para abrir.');
      if (ehImagem(completo)) setAberto(completo);
      else await abrirDocumento(completo);
    } catch (e) {
      Alert.alert('Não foi possível abrir', e.message);
    } finally {
      setAbrindo(null);
    }
  }

  return { abrir, abrindo, visualizador: <VisualizadorImagem doc={aberto} aoFechar={() => setAberto(null)} /> };
}

function VisualizadorImagem({ doc, aoFechar }) {
  const [compartilhando, setCompartilhando] = useState(false);

  async function compartilhar() {
    setCompartilhando(true);
    try {
      await abrirDocumento(doc);
    } catch (e) {
      Alert.alert('Não foi possível compartilhar', e.message);
    } finally {
      setCompartilhando(false);
    }
  }

  return (
    <Modal visible={!!doc} animationType="fade" onRequestClose={aoFechar}>
      <SafeAreaView style={styles.fundo}>
        <View style={styles.topo}>
          <Text style={styles.nome} numberOfLines={1}>{doc?.nome_arquivo}</Text>
          <Pressable onPress={aoFechar} hitSlop={12} accessibilityRole="button" accessibilityLabel="Fechar">
            <Ionicons name="close" size={28} color="#fff" />
          </Pressable>
        </View>
        {doc ? <Image source={{ uri: `data:${doc.tipo_arquivo};base64,${doc.conteudo_base64}` }} style={styles.imagem} resizeMode="contain" /> : null}
        <Pressable onPress={compartilhar} style={styles.botao} accessibilityRole="button">
          {compartilhando ? <ActivityIndicator color="#fff" /> : <Ionicons name="share-outline" size={20} color="#fff" />}
          <Text style={styles.botaoTexto}>Compartilhar / salvar</Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: '#000' },
  topo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: espaco.lg, gap: 12 },
  nome: { flex: 1, color: '#fff', fontSize: 15, fontWeight: '600' },
  imagem: { flex: 1, width: '100%' },
  botao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, margin: espaco.lg, height: 50, borderRadius: 14, backgroundColor: cores.marca.primaria },
  botaoTexto: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
