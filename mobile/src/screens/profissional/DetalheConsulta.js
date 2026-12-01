import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AnaliseLaudo, Botao, Campo, Cartao, Carregando, EscolherHorario, LinhaDocumento, Opcoes, SeloStatus, Tela } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, texto } from '../../theme';
import { dataBR, diaDaSemana, soHora } from '../../utils/formatar';

async function buscarDetalhes(consulta) {
  const [tramites, documentos] = await Promise.all([
    prof.listarTramites(consulta.id_agendamento).catch(() => []),
    prof.documentosDoAgendamento(consulta.id_agendamento, consulta.id_paciente).catch(() => []),
  ]);
  return { tramites, documentos };
}

/** Detalhe de uma consulta: trâmites, documentos e ações (aprovar, reagendar, cancelar, registrar sessão). */
export default function DetalheConsulta({ navigation, route }) {
  const [consulta, setConsulta] = useState(route.params.consulta);
  const { dados, carregando, tentarDeNovo } = useCarregar(() => buscarDetalhes(consulta), { tramites: [], documentos: [] });
  const [nota, setNota] = useState('');
  const [tipoNota, setTipoNota] = useState('interna');
  const [motivo, setMotivo] = useState('');
  const [modo, setModo] = useState(null); // 'info' | 'negar' | 'reagendar'
  const [novaData, setNovaData] = useState(null);
  const [novaHora, setNovaHora] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  const aguardando = consulta.status === 'Agendado' || consulta.status === 'Pendente';
  const TIPOS = { em_analise: 'Em análise', mais_informacoes: 'Mais informações', concluido: 'Atendimento concluído', resposta_paciente: 'Resposta do paciente', negado: 'Negada', interna: 'Anotação interna', sistema: 'Sistema' };
  const aberta = consulta.status === 'Confirmado';

  async function executar(acao, novoStatus) {
    setOcupado(true);
    try {
      await acao();
      if (novoStatus) setConsulta((c) => ({ ...c, status: novoStatus }));
      setModo(null);
      tentarDeNovo();
    } catch (e) {
      Alert.alert('Erro', e.message);
    } finally {
      setOcupado(false);
    }
  }

  function cancelar() {
    Alert.alert('Cancelar consulta', `Cancelar a consulta de ${consulta.nome_paciente}?`, [
      { text: 'Voltar', style: 'cancel' },
      { text: 'Cancelar consulta', style: 'destructive', onPress: () => executar(() => prof.cancelarAgendamento(consulta.id_agendamento), 'Cancelado') },
    ]);
  }

  function reagendar() {
    if (!novaData || !novaHora) return Alert.alert('Atenção', 'Escolha a nova data e o horário.');
    executar(async () => {
      await prof.reagendar({
        id_paciente: consulta.id_paciente,
        data_consulta: novaData,
        horario: novaHora,
        observacoes: consulta.observacoes,
        id_agendamento_original: consulta.id_agendamento,
      });
      navigation.goBack();
    });
  }

  async function adicionarNota() {
    if (!nota.trim()) return;
    await executar(() => prof.criarTramite(consulta.id_agendamento, nota.trim(), tipoNota));
    setNota('');
  }

  return (
    <Tela voltar titulo={consulta.nome_paciente} subtitulo={`${diaDaSemana(consulta.data_consulta)}, ${dataBR(consulta.data_consulta)} · ${soHora(consulta.horario)}`}>
      <View style={styles.linhaEntre}>
        <SeloStatus status={consulta.status} />
        {consulta.telefone_paciente ? <Text style={texto.legenda}>{consulta.telefone_paciente}</Text> : null}
      </View>

      <Cartao>
        <Text style={[texto.legenda, { fontWeight: '600' }]}>Queixa / observações do paciente</Text>
        <Text style={texto.corpo}>{consulta.observacoes || 'Sem observações.'}</Text>
      </Cartao>

      {consulta.status === 'Agendado' || consulta.status === 'Pendente' ? (
        <>
          {consulta.status === 'Pendente' && consulta.motivo_pendencia ? (
            <Cartao>
              <Text style={[texto.legenda, { fontWeight: '600' }]}>Ajuste pedido ao paciente</Text>
              <Text style={texto.corpo}>{consulta.motivo_pendencia}</Text>
            </Cartao>
          ) : null}
          <Botao rotulo="Aprovar consulta" carregando={ocupado} onPress={() => executar(() => prof.responderSolicitacao(consulta.id_agendamento, 'Aprovado'), 'Confirmado')} />
          <Botao rotulo="Pedir ajuste ao paciente" variante="secundario" onPress={() => { setModo(modo === 'info' ? null : 'info'); setMotivo(''); }} />
          <Botao rotulo="Negar solicitação" variante="perigo" onPress={() => { setModo(modo === 'negar' ? null : 'negar'); setMotivo(''); }} />
          {modo === 'info' || modo === 'negar' ? (
            <Cartao>
              <Campo rotulo={modo === 'negar' ? 'Motivo da negativa (o paciente vai ver)' : 'O que você precisa saber? (o paciente vai ver)'} value={motivo} onChangeText={setMotivo} multiline maxLength={1000} />
              <Text style={texto.legenda}>{motivo.trim().length}/1000 · mínimo 5 caracteres</Text>
              <Botao
                rotulo="Enviar"
                desabilitado={motivo.trim().length < 5}
                carregando={ocupado}
                onPress={() => executar(() => prof.responderSolicitacao(consulta.id_agendamento, modo === 'negar' ? 'Negado' : 'Pendente', motivo.trim()), modo === 'negar' ? 'Cancelado' : 'Pendente')}
              />
            </Cartao>
          ) : null}
        </>
      ) : null}

      {aberta ? (
        <>
          <Botao rotulo="Registrar sessão (finalizar)" onPress={() => navigation.navigate('RegistrarSessao', { consulta, paciente: { id_paciente: consulta.id_paciente, nome: consulta.nome_paciente } })} />
          <Botao rotulo="Reagendar" variante="secundario" onPress={() => setModo(modo === 'reagendar' ? null : 'reagendar')} />
          {modo === 'reagendar' ? (
            <Cartao>
              <EscolherHorario data={novaData} hora={novaHora} aoMudar={(d, h) => { setNovaData(d); setNovaHora(h); }} />
              <Botao rotulo="Confirmar reagendamento" carregando={ocupado} desabilitado={!novaData || !novaHora} onPress={reagendar} />
            </Cartao>
          ) : null}
        </>
      ) : null}

      {aguardando || aberta ? <Botao rotulo="Cancelar consulta" variante="perigo" onPress={cancelar} /> : null}

      <Text style={texto.subtitulo}>Documentos desta consulta</Text>
      {carregando ? <Carregando /> : null}
      {!carregando && dados.documentos.length === 0 ? <Text style={texto.corpo}>Nenhum documento anexado.</Text> : null}
      {dados.documentos.map((d) => (
        <LinhaDocumento key={d.id_documento} doc={d} />
      ))}

      {dados.documentos.length > 0 ? <AnaliseLaudo idAgendamento={consulta.id_agendamento} /> : null}

      <Text style={texto.subtitulo}>Trâmites</Text>
      {dados.tramites.length === 0 ? <Text style={texto.corpo}>Sem trâmites registrados.</Text> : null}
      {dados.tramites.map((t) => (
        <View key={t.id_tramite} style={styles.tramite}>
          <Text style={styles.tramiteNumero}>{t.numero_tramite}</Text>
          <View style={{ flex: 1 }}>
            <Text style={texto.corpo}>{t.descricao}</Text>
            <Text style={texto.legenda}>
              {TIPOS[t.tipo] || 'Trâmite'} · {t.usuario_nome} · {dataBR(t.criado_em)}
            </Text>
          </View>
        </View>
      ))}
      <Text style={texto.legenda}>Tipo do registro</Text>
      <Opcoes opcoes={['interna', 'em_analise', 'mais_informacoes', 'concluido']} valor={tipoNota} aoMudar={setTipoNota} colunas={2} rotulo={(k) => ({ interna: 'Anotação interna', em_analise: 'Em análise', mais_informacoes: 'Pedir informações', concluido: 'Concluído' })[k]} />
      <Text style={texto.legenda}>{tipoNota === 'interna' ? 'Só você vê esta anotação.' : 'O paciente verá esta mensagem em Minhas consultas.'}</Text>
      <Campo rotulo="Mensagem ao paciente / anotação no atendimento" value={nota} onChangeText={setNota} multiline maxLength={2000} />
      <Botao rotulo="Registrar no atendimento" variante="secundario" desabilitado={!nota.trim()} carregando={ocupado} onPress={adicionarNota} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  linhaEntre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tramite: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  tramiteNumero: { width: 26, height: 26, borderRadius: 13, textAlign: 'center', lineHeight: 26, fontSize: 12, fontWeight: '700', color: cores.marca.escura, backgroundColor: cores.marca.suave, overflow: 'hidden' },
});
