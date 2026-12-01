import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Botao, Cartao, Tela } from '../../components';
import * as prof from '../../services/profissional';
import { cores, raio, texto } from '../../theme';
import { dataBR } from '../../utils/formatar';

const BOAS_VINDAS = { de: 'ia', texto: 'Olá, Luana! Descreva o caso e eu sugiro pontos de avaliação e conduta. Sou um apoio: a decisão clínica é sua.' };

/** Chat com o Copiloto clínico do sistema web (triagem de red flags + IA generativa). */
// Transforma a análise do backend em balões (alertas de triagem, próximos passos e resposta da IA)
function balaoDaAnalise(analise) {
  const lista = [];
  (analise?.triagem?.alertas || []).forEach((a) => lista.push({ de: 'alerta', texto: `⚠ ${a.descricao}\nConduta: ${a.conduta}` }));
  const passos = analise?.proximosPassos || [];
  if (passos.length) lista.push({ de: 'ia', texto: `Próximos passos sugeridos:\n• ${passos.join('\n• ')}` });
  if (analise?.ia?.resposta) lista.push({ de: 'ia', texto: analise.ia.resposta });
  return lista;
}

export default function Copiloto({ navigation, route }) {
  const pacienteAtendimento = route.params?.paciente;
  const [mensagens, setMensagens] = useState([BOAS_VINDAS]);
  const [verHistorico, setVerHistorico] = useState(false);
  const [conversas, setConversas] = useState([]);
  const [carregandoLista, setCarregandoLista] = useState(false);
  const [entrada, setEntrada] = useState('');
  const [enviando, setEnviando] = useState(false);
  const conversa = useRef(null);
  const [statusIA, setStatusIA] = useState(null);

  // Mostra se a IA generativa (Google Gemini) está ligada no servidor
  useEffect(() => {
    prof
      .copilotoStatus()
      .then((s) => setStatusIA(s?.ia || null))
      .catch(() => setStatusIA(null));
  }, []);

  // Abre um atendimento já ligado a um paciente (vindo da ficha do paciente)
  useEffect(() => {
    if (!pacienteAtendimento) return;
    (async () => {
      setEnviando(true);
      try {
        const r = await prof.copilotoAtendimento(pacienteAtendimento.id_paciente);
        conversa.current = r.conversaId;
        setMensagens([{ de: 'ia', texto: `Atendimento de ${pacienteAtendimento.nome} aberto. Descreva o relato ou faça uma pergunta sobre o caso.` }, ...balaoDaAnalise(r.analise)]);
        if (r.iaPendente) {
          const ia = await prof.copilotoResposta(r.conversaId, r.mensagemId);
          if (ia?.resposta) adicionar({ de: 'ia', texto: ia.resposta });
        }
      } catch (e) {
        adicionar({ de: 'alerta', texto: e.message });
      } finally {
        setEnviando(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function abrirHistorico() {
    setVerHistorico(true);
    setCarregandoLista(true);
    try {
      setConversas((await prof.copilotoConversas()) || []);
    } catch (e) {
      Alert.alert('Histórico', e.message);
    } finally {
      setCarregandoLista(false);
    }
  }

  async function reabrir(id) {
    try {
      const c = await prof.copilotoConversa(id);
      conversa.current = c.id;
      const lista = [{ de: 'ia', texto: `Atendimento de ${dataBR(c.criado_em)} reaberto. Pode continuar de onde parou.` }];
      (c.mensagens || []).forEach((m) => {
        if (m.tipo !== 'ficha') lista.push({ de: 'eu', texto: m.texto });
        lista.push(...balaoDaAnalise(m.analise));
      });
      setMensagens(lista);
      setVerHistorico(false);
    } catch (e) {
      Alert.alert('Não foi possível abrir', e.message);
    }
  }

  function excluirConversa(c) {
    Alert.alert('Excluir atendimento', 'Excluir esta conversa do histórico?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await prof.copilotoExcluir(c.id);
            setConversas((l) => l.filter((x) => x.id !== c.id));
            if (conversa.current === c.id) novaConversa();
          } catch (e) {
            Alert.alert('Erro', e.message);
          }
        },
      },
    ]);
  }

  function adicionar(msg) {
    setMensagens((m) => [...m, msg]);
  }

  async function enviar() {
    const pergunta = entrada.trim();
    if (!pergunta || enviando) return;
    setEntrada('');
    adicionar({ de: 'eu', texto: pergunta });
    setEnviando(true);
    try {
      // Etapa 1: análise por regras (red flags, próximos passos)
      const r = await prof.copilotoEnviar(pergunta, conversa.current);
      conversa.current = r.conversaId;
      balaoDaAnalise({ ...r.analise, ia: undefined }).forEach(adicionar);

      // Etapa 2: resposta da IA generativa
      if (r.iaPendente) {
        const ia = await prof.copilotoResposta(r.conversaId, r.mensagemId);
        adicionar({ de: 'ia', texto: ia?.resposta || ia?.erro || 'A IA não retornou resposta desta vez.' });
      }
    } catch (e) {
      adicionar({ de: 'alerta', texto: e.message });
    } finally {
      setEnviando(false);
    }
  }

  function novaConversa() {
    conversa.current = null;
    setMensagens([BOAS_VINDAS]);
  }

  return (
    <Tela voltar titulo="Copiloto clínico" subtitulo="Apoio a casos com IA" acao={<Pressable onPress={verHistorico ? () => setVerHistorico(false) : abrirHistorico} accessibilityLabel="Histórico de atendimentos"><Ionicons name="time-outline" size={26} color={cores.marca.primaria} /></Pressable>}>
      {verHistorico ? (
        <>
          <Text style={texto.subtitulo}>Atendimentos anteriores</Text>
          {carregandoLista ? <ActivityIndicator color={cores.marca.primaria} /> : null}
          {!carregandoLista && conversas.length === 0 ? <Text style={texto.corpo}>Nenhum atendimento salvo ainda.</Text> : null}
          {conversas.map((c) => (
            <Cartao key={c.id} onPress={() => reabrir(c.id)} style={styles.itemHistorico}>
              <View style={{ flex: 1 }}>
                <Text style={texto.subtitulo} numberOfLines={2}>{c.titulo || 'Atendimento'}</Text>
                <Text style={texto.legenda}>{c.paciente_nome ? `${c.paciente_nome} · ` : ''}{dataBR(c.atualizado_em || c.criado_em)} · {c.total_mensagens ?? 0} msg</Text>
              </View>
              <Pressable onPress={() => excluirConversa(c)} hitSlop={10} accessibilityLabel="Excluir atendimento">
                <Ionicons name="trash-outline" size={20} color={cores.erro.texto} />
              </Pressable>
            </Cartao>
          ))}
          <Botao rotulo="Voltar à conversa" variante="secundario" onPress={() => setVerHistorico(false)} />
        </>
      ) : null}
      {statusIA ? (
        <View style={[styles.balao, statusIA.habilitada ? styles.ia : styles.alerta, { alignSelf: 'stretch', maxWidth: '100%' }]}>
          <Text style={[texto.legenda, !statusIA.habilitada && { color: cores.alerta.texto }]}>
            {statusIA.habilitada
              ? `IA ativa · ${statusIA.provedor} (${statusIA.modelo}). A triagem de sinais de alerta funciona sempre.`
              : `IA generativa desligada no servidor${statusIA.motivo ? ` (${statusIA.motivo})` : ''}. A triagem de sinais de alerta continua funcionando. Para ligar, configure a chave do Gemini no .env do backend (veja o README).`}
          </Text>
        </View>
      ) : null}
      {!verHistorico ? mensagens.map((m, i) => (
        <View key={i} style={[styles.balao, m.de === 'eu' ? styles.eu : m.de === 'alerta' ? styles.alerta : styles.ia]}>
          <Text style={[texto.corpo, m.de === 'eu' && { color: cores.texto.inverso }, m.de === 'alerta' && { color: cores.alerta.texto }]}>{m.texto}</Text>
        </View>
      )) : null}
      {enviando ? <ActivityIndicator color={cores.marca.primaria} /> : null}

      <View style={styles.entrada}>
        <TextInput
          value={entrada}
          onChangeText={setEntrada}
          placeholder="Pergunte sobre o caso…"
          placeholderTextColor={cores.texto.desabilitado}
          style={{ flex: 1, fontSize: 14, color: cores.texto.principal }}
          onSubmitEditing={enviar}
          multiline
          maxLength={2000}
        />
        <Pressable onPress={enviar} style={styles.enviar} accessibilityRole="button" accessibilityLabel="Enviar" disabled={enviando}>
          <Ionicons name="send" size={18} color={cores.texto.inverso} />
        </Pressable>
      </View>
      <Text style={[texto.legenda, { textAlign: 'center' }]}>Ferramenta de apoio. Não substitui o julgamento clínico.</Text>
      <Botao rotulo="Nova conversa" variante="texto" onPress={novaConversa} />
      <Botao rotulo="Voltar ao painel" variante="texto" onPress={() => navigation.goBack()} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  balao: { padding: 14, borderRadius: raio.lg, maxWidth: '88%' },
  itemHistorico: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  eu: { alignSelf: 'flex-end', backgroundColor: cores.marca.primaria },
  ia: { alignSelf: 'flex-start', backgroundColor: cores.fundo.card, borderWidth: 1, borderColor: cores.borda },
  alerta: { alignSelf: 'flex-start', backgroundColor: cores.alerta.fundo },
  entrada: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, padding: 6, borderRadius: raio.pill, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.fundo.card },
  enviar: { width: 40, height: 40, borderRadius: 20, backgroundColor: cores.marca.primaria, alignItems: 'center', justifyContent: 'center' },
});
