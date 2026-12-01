import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Botao, Campo, Cartao, Carregando, SeloConsulta, Tela } from '../../components';
import { useCarregar } from '../../hooks';
import { escolherArquivo } from '../../services/arquivos';
import * as paciente from '../../services/paciente';
import { cores, raio, texto } from '../../theme';
import { dataBR, dataHoraBR, diaDaSemana, ehNegada, separarObservacao, soData, soHora } from '../../utils/formatar';
import { LIMITES } from '../../utils/validar';

const TIPOS = {
  em_analise: { rotulo: 'Em análise', icone: 'hourglass-outline' },
  mais_informacoes: { rotulo: 'Precisamos de mais informações', icone: 'help-circle-outline' },
  concluido: { rotulo: 'Atendimento concluído', icone: 'checkmark-circle-outline' },
  resposta_paciente: { rotulo: 'Sua mensagem', icone: 'person-outline' },
  negado: { rotulo: 'Solicitação negada', icone: 'close-circle-outline' },
};

async function buscar(idAgendamento) {
  const [tramites, sessoes] = await Promise.all([paciente.tramites().catch(() => []), paciente.sessoes().catch(() => [])]);
  return {
    tramites: tramites
      .filter((t) => String(t.id_agendamento) === String(idAgendamento) && TIPOS[t.tipo])
      .sort((a, b) => new Date(a.criado_em) - new Date(b.criado_em) || a.numero_tramite - b.numero_tramite),
    sessao: sessoes.find((s) => s.id_agendamento === idAgendamento) || null,
  };
}

/** Consulta do paciente: situação, ações (responder ajuste, reenviar negada, cancelar) e conversa do atendimento. */
export default function DetalheConsultaPaciente({ navigation, route }) {
  const consulta = route.params.consulta;
  const { dados, carregando, tentarDeNovo } = useCarregar(() => buscar(consulta.id_agendamento), { tramites: [], sessao: null });
  const [modo, setModo] = useState(null); // 'reenviar'
  const [obs, setObs] = useState('');
  const [anexo, setAnexo] = useState(null);
  const [mensagem, setMensagem] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const { tipo: tipoAtendimento, texto: queixa } = separarObservacao(consulta.observacoes);
  const negada = ehNegada(consulta);
  const ultimo = dados.tramites[dados.tramites.length - 1];
  const aguardandoVoce = ultimo?.tipo === 'mais_informacoes' && ['Agendado', 'Pendente', 'Confirmado'].includes(consulta.status);
  const podeConversar = ['Agendado', 'Pendente', 'Confirmado'].includes(consulta.status);

  async function anexar() {
    try {
      const arquivo = await escolherArquivo();
      if (arquivo) setAnexo(arquivo);
    } catch (e) {
      Alert.alert('Anexo', e.message);
    }
  }

  async function reenviar() {
    const resposta = obs.trim();
    if (!resposta) return Alert.alert('Atenção', 'Escreva sua resposta antes de reenviar.');
    if (resposta.length > LIMITES.mensagem) return Alert.alert('Atenção', `A resposta pode ter no máximo ${LIMITES.mensagem} caracteres.`);
    setOcupado(true);
    try {
      await paciente.reenviarSolicitacao(consulta.id_agendamento, resposta);
      if (anexo) await paciente.enviarDocumento({ ...anexo, id_agendamento: consulta.id_agendamento });
      Alert.alert('Enviado', anexo ? 'Solicitação e documento reenviados.' : 'Solicitação reenviada! Aguarde a confirmação da profissional.');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Não foi possível reenviar', e.message);
      setOcupado(false);
    }
  }

  function cancelar(negadaAcao) {
    Alert.alert('Cancelar solicitação', 'Deseja cancelar esta solicitação de consulta?', [
      { text: 'Não' },
      {
        text: 'Sim, cancelar',
        style: 'destructive',
        onPress: async () => {
          try {
            if (negadaAcao) await paciente.encerrarNegada(consulta.id_agendamento);
            else await paciente.cancelarAgendamento(consulta.id_agendamento);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Erro', e.message);
          }
        },
      },
    ]);
  }

  async function enviarMensagem() {
    const msg = mensagem.trim();
    if (!msg) return;
    if (msg.length > LIMITES.mensagem) return Alert.alert('Atenção', `A mensagem pode ter no máximo ${LIMITES.mensagem} caracteres.`);
    setOcupado(true);
    try {
      await paciente.responderAtendimento(consulta.id_agendamento, msg);
      setMensagem('');
      tentarDeNovo();
    } catch (e) {
      Alert.alert('Não foi possível enviar', e.message);
    } finally {
      setOcupado(false);
    }
  }

  const sessao = dados.sessao;

  return (
    <Tela voltar titulo="Consulta" subtitulo={`${diaDaSemana(soData(consulta.data_consulta))}, ${dataBR(consulta.data_consulta)} · ${soHora(consulta.horario)}`}>
      <View style={styles.linhaEntre}>
        <SeloConsulta consulta={consulta} />
        {tipoAtendimento ? <Text style={texto.legenda}>{tipoAtendimento}</Text> : null}
      </View>
      {queixa ? (
        <Cartao>
          <Text style={[texto.legenda, { fontWeight: '600' }]}>O que você relatou</Text>
          <Text style={texto.corpo}>{queixa}</Text>
        </Cartao>
      ) : null}

      {consulta.status === 'Pendente' || negada ? (
        <View style={[styles.aviso, negada && styles.avisoNegada]}>
          <Ionicons name={negada ? 'close-circle-outline' : 'alert-circle-outline'} size={20} color={negada ? cores.erro.texto : cores.alerta.texto} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.avisoTitulo, negada && { color: cores.erro.texto }]}>{negada ? 'A profissional negou esta solicitação' : 'A profissional pediu um ajuste'}</Text>
            <Text style={[styles.avisoTexto, negada && { color: cores.erro.texto }]}>
              {negada ? `Motivo: ${consulta.motivo_negativa || 'não informado'}` : consulta.motivo_pendencia || 'A profissional solicitou informações adicionais.'}
            </Text>
          </View>
        </View>
      ) : null}

      {consulta.status === 'Pendente' || negada ? (
        modo === 'reenviar' ? (
          <Cartao>
            <Campo rotulo={negada ? 'Ajuste sua solicitação' : 'Sua resposta'} value={obs} onChangeText={setObs} multiline maxLength={LIMITES.mensagem} placeholder="Conte mais sobre o que está sentindo…" />
            <Text style={texto.legenda}>{obs.length}/{LIMITES.mensagem}</Text>
            <Botao rotulo={anexo ? `Anexo: ${anexo.nome_arquivo}` : 'Anexar exame ou laudo (opcional, até 5 MB)'} variante="secundario" onPress={anexar} />
            <Botao rotulo="Reenviar solicitação" onPress={reenviar} carregando={ocupado} />
            <Botao rotulo="Voltar" variante="texto" onPress={() => setModo(null)} />
          </Cartao>
        ) : (
          <>
            <Botao rotulo={negada ? 'Ajustar e reenviar' : 'Responder'} onPress={() => setModo('reenviar')} />
            {negada ? <Botao rotulo="Cancelar solicitação" variante="secundario" onPress={() => cancelar(true)} /> : null}
          </>
        )
      ) : null}

      {consulta.status === 'Agendado' ? <Botao rotulo="Cancelar solicitação" variante="secundario" onPress={() => cancelar(false)} /> : null}
      {consulta.status === 'Confirmado' ? <Text style={texto.legenda}>Para alterar uma consulta confirmada, fale com a clínica pelo WhatsApp (aba Início).</Text> : null}

      {consulta.status === 'Finalizado' ? (
        <Cartao>
          <Text style={texto.subtitulo}>Informações do atendimento</Text>
          {sessao ? (
            <>
              {sessao.orientacoes_paciente ? <Text style={texto.corpo}>Orientações: {sessao.orientacoes_paciente}</Text> : null}
              {sessao.prescricao_texto ? <Text style={texto.corpo}>Prescrição:{'\n'}{sessao.prescricao_texto}</Text> : null}
              {sessao.medicamentos ? <Text style={texto.corpo}>Medicamentos / suplementos: {sessao.medicamentos}</Text> : null}
              {sessao.proxima_sessao_data ? (
                <Text style={[texto.corpo, { fontWeight: '600', color: cores.marca.escura }]}>
                  Próxima sessão: {dataBR(sessao.proxima_sessao_data)}{sessao.proxima_sessao_hora ? ` às ${soHora(sessao.proxima_sessao_hora)}` : ''}
                </Text>
              ) : null}
              {!sessao.orientacoes_paciente && !sessao.prescricao_texto && !sessao.medicamentos ? <Text style={texto.legenda}>Nenhuma orientação registrada.</Text> : null}
            </>
          ) : (
            <Text style={texto.legenda}>Nenhuma orientação registrada.</Text>
          )}
        </Cartao>
      ) : null}

      <Text style={texto.subtitulo}>Atendimento ({dados.tramites.length})</Text>
      {aguardandoVoce ? <Text style={[texto.corpo, { color: cores.alerta.texto }]}>A profissional aguarda sua resposta.</Text> : null}
      {carregando ? <Carregando /> : null}
      {!carregando && dados.tramites.length === 0 ? <Text style={texto.corpo}>Ainda não há atualizações neste atendimento. Se tiver alguma dúvida, escreva abaixo.</Text> : null}
      {dados.tramites.map((t, i) => {
        const info = TIPOS[t.tipo];
        const deVoce = t.tipo === 'resposta_paciente';
        return (
          <View key={t.id_tramite} style={[styles.tramite, deVoce && styles.tramiteVoce]}>
            <View style={styles.tramiteTopo}>
              <Ionicons name={info.icone} size={16} color={cores.marca.primaria} />
              <Text style={styles.tramiteTipo}>Nº {String(i + 1).padStart(2, '0')} · {info.rotulo}</Text>
            </View>
            <Text style={texto.corpo}>{t.descricao}</Text>
            <Text style={texto.legenda}>
              {deVoce ? 'Você' : t.usuario_nome || 'Profissional'} · {dataHoraBR(t.criado_em)}
            </Text>
          </View>
        );
      })}

      {podeConversar ? (
        <>
          <Campo rotulo={aguardandoVoce ? 'Responder à profissional' : 'Enviar mensagem à profissional'} value={mensagem} onChangeText={setMensagem} multiline maxLength={LIMITES.mensagem} placeholder="Escreva aqui…" />
          <Text style={texto.legenda}>{mensagem.length}/{LIMITES.mensagem}</Text>
          <Botao rotulo="Enviar" variante="secundario" desabilitado={!mensagem.trim()} carregando={ocupado} onPress={enviarMensagem} />
        </>
      ) : null}
    </Tela>
  );
}

const styles = StyleSheet.create({
  linhaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  aviso: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: raio.md, backgroundColor: cores.alerta.fundo },
  avisoNegada: { backgroundColor: cores.erro.fundo },
  avisoTitulo: { fontSize: 13, fontWeight: '700', color: cores.alerta.texto },
  avisoTexto: { fontSize: 13, lineHeight: 19, color: cores.alerta.texto },
  tramite: { gap: 4, padding: 12, borderRadius: raio.md, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.fundo.card },
  tramiteVoce: { backgroundColor: cores.marca.fundoSuave, borderColor: cores.marca.suave },
  tramiteTopo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tramiteTipo: { fontSize: 12, fontWeight: '700', color: cores.marca.escura },
});
