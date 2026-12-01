import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Carregando, ErroCarregar, Selo, Tela, Vazio, useVisualizador } from '../../components';
import { useCarregar } from '../../hooks';
import { escolherArquivo, escolherFoto } from '../../services/arquivos';
import * as paciente from '../../services/paciente';
import { cores, texto } from '../../theme';
import { dataBR } from '../../utils/formatar';

function tamanho(bytes) {
  if (!bytes) return '';
  return bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function Documentos() {
  const docs = useCarregar(() => paciente.listarDocumentos(), []);
  const sessoes = useCarregar(() => paciente.sessoes().catch(() => []), []);
  const { abrir, abrindo, visualizador } = useVisualizador();

  // Prescrição mais recente registrada pela profissional (sessão)
  const ultima = [...sessoes.dados].filter((s) => s.prescricao_texto).sort((a, b) => String(b.data_sessao).localeCompare(String(a.data_sessao)))[0];
  const exercicios = ultima ? ultima.prescricao_texto.split('\n').filter((l) => l.trim()) : [];

  async function enviar(escolher) {
    try {
      const arquivo = await escolher();
      if (!arquivo) return;
      const { dataUrl, ...corpo } = arquivo;
      await paciente.enviarDocumento(corpo);
      Alert.alert('Enviado', 'Documento enviado para a profissional.');
      docs.tentarDeNovo();
    } catch (e) {
      Alert.alert('Não foi possível enviar', e.message);
    }
  }

  function aoEnviar() {
    Alert.alert('Enviar documento', 'De onde vem o arquivo?', [
      { text: 'Arquivos (PDF/imagem)', onPress: () => enviar(escolherArquivo) },
      { text: 'Galeria', onPress: () => enviar(() => escolherFoto('galeria')) },
      { text: 'Câmera', onPress: () => enviar(() => escolherFoto('camera')) },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  function excluir(doc) {
    Alert.alert('Excluir documento', `Excluir "${doc.nome_arquivo}"?`, [
      { text: 'Não' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await paciente.excluirDocumento(doc.id_documento);
            docs.tentarDeNovo();
          } catch (e) {
            Alert.alert('Erro', e.message);
          }
        },
      },
    ]);
  }

  return (
    <Tela
      titulo="Documentos"
      subtitulo="Envie exames e receitas e acompanhe suas prescrições."
      aoAtualizar={() => { docs.recarregar(); sessoes.recarregar(); }}
      atualizando={docs.atualizando}
    >
      <Botao rotulo="Enviar novo documento" onPress={aoEnviar} />

      {docs.carregando ? <Carregando /> : null}
      {docs.erro ? <ErroCarregar mensagem={docs.erro} aoTentar={docs.tentarDeNovo} /> : null}
      {!docs.carregando && !docs.erro && docs.dados.length === 0 ? <Vazio mensagem="Nenhum documento enviado ainda." icone="folder-open-outline" /> : null}

      {docs.dados.map((d) => (
        <Cartao key={d.id_documento} style={styles.linha} onPress={() => abrir(d, paciente.baixarDocumento)}>
          <Ionicons name={d.tipo_arquivo?.startsWith('image') ? 'image-outline' : 'document-text-outline'} size={22} color={cores.marca.primaria} />
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo} numberOfLines={1}>{d.nome_arquivo}</Text>
            <Text style={texto.legenda}>
              {dataBR(d.data_upload)} · {tamanho(d.tamanho_bytes)}
            </Text>
          </View>
          {abrindo === d.id_documento ? <ActivityIndicator color={cores.marca.primaria} /> : <Selo texto="Abrir" fundo={cores.marca.suave} cor={cores.marca.escura} />}
          <Pressable onPress={() => excluir(d)} hitSlop={10} accessibilityLabel="Excluir documento">
            <Ionicons name="trash-outline" size={20} color={cores.erro.texto} />
          </Pressable>
        </Cartao>
      ))}
      {docs.dados.length > 0 ? <Text style={texto.legenda}>Toque para abrir (imagens abrem aqui no app; PDFs no leitor do celular); use a lixeira para excluir.</Text> : null}

      <Text style={texto.subtitulo}>Prescrição atual</Text>
      <Cartao>
        {exercicios.length === 0 ? <Text style={texto.corpo}>A profissional ainda não registrou uma prescrição.</Text> : null}
        {exercicios.map((linha) => (
          <View key={linha} style={styles.linha}>
            <Ionicons name="checkmark-circle-outline" size={18} color={cores.marca.destaque} />
            <Text style={[texto.corpo, { flex: 1 }]}>{linha}</Text>
          </View>
        ))}
        {ultima?.orientacoes_paciente ? <Text style={[texto.legenda, { marginTop: 6 }]}>Orientações: {ultima.orientacoes_paciente}</Text> : null}
      </Cartao>
      {visualizador}
    </Tela>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
