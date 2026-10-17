import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Botao, Tela } from '@/components';
import { cores, raio, texto } from '@/theme';

interface Mensagem {
  de: 'eu' | 'ia';
  texto: string;
}

export default function Copiloto() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([
    { de: 'ia', texto: 'Olá, Luana! Descreva o caso e eu sugiro pontos de avaliação e conduta. Sou um apoio: a decisão clínica é sua.' },
  ]);
  const [entrada, setEntrada] = useState('');

  // TODO (Entrega 3): POST /api/copiloto/conversas/mensagens (Google Gemini no backend)
  function enviar() {
    if (!entrada.trim()) return;
    setMensagens((m) => [
      ...m,
      { de: 'eu', texto: entrada.trim() },
      { de: 'ia', texto: 'Resposta de demonstração. Na versão final, a análise vem do Copiloto do sistema.' },
    ]);
    setEntrada('');
  }

  return (
    <Tela titulo="Copiloto clínico" subtitulo="Apoio a casos com IA">
      {mensagens.map((m, i) => (
        <View key={i} style={[styles.balao, m.de === 'eu' ? styles.eu : styles.ia]}>
          <Text style={[texto.corpo, m.de === 'eu' && { color: cores.texto.inverso }]}>{m.texto}</Text>
        </View>
      ))}
      <View style={styles.entrada}>
        <TextInput
          value={entrada}
          onChangeText={setEntrada}
          placeholder="Pergunte sobre o caso…"
          placeholderTextColor={cores.texto.desabilitado}
          style={{ flex: 1, fontSize: 14, color: cores.texto.principal }}
          onSubmitEditing={enviar}
        />
        <Pressable onPress={enviar} style={styles.enviar} accessibilityRole="button" accessibilityLabel="Enviar">
          <Ionicons name="send" size={18} color={cores.texto.inverso} />
        </Pressable>
      </View>
      <Text style={[texto.legenda, { textAlign: 'center' }]}>Ferramenta de apoio. Não substitui o julgamento clínico.</Text>
      <Botao rotulo="Voltar ao painel" variante="texto" onPress={() => router.back()} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  balao: { padding: 14, borderRadius: raio.lg, maxWidth: '88%' },
  eu: { alignSelf: 'flex-end', backgroundColor: cores.marca.primaria },
  ia: { alignSelf: 'flex-start', backgroundColor: cores.fundo.card, borderWidth: 1, borderColor: cores.borda },
  entrada: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, padding: 6, borderRadius: raio.pill, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.fundo.card },
  enviar: { width: 40, height: 40, borderRadius: 20, backgroundColor: cores.marca.primaria, alignItems: 'center', justifyContent: 'center' },
});
