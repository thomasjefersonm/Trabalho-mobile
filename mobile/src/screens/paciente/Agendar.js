import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Botao, Campo, Cartao, Carregando, Datas, ErroCarregar, Opcoes, Tela, Vazio } from '../../components';
import { useCarregar } from '../../hooks';
import * as paciente from '../../services/paciente';
import { escolherArquivo } from '../../services/arquivos';
import { cores, espaco, texto } from '../../theme';
import { dataBR, diaDaSemana, hoje, soData, soHora } from '../../utils/formatar';
import { LIMITES } from '../../utils/validar';

const TIPOS_PADRAO = ['Fisioterapia', 'Pilates'];

export default function Agendar({ navigation }) {
  const { dados: horarios, carregando, erro, atualizando, recarregar, tentarDeNovo } = useCarregar(() => paciente.disponibilidade(), []);
  const [tipo, setTipo] = useState(null);
  const [data, setData] = useState(null);
  const [hora, setHora] = useState(null);
  const [obs, setObs] = useState('');
  const [exame, setExame] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  // Tipos de atendimento oferecidos pela agenda ("Ambos" vale para os dois)
  const futuros = horarios.filter((h) => !h.ocupado && soData(h.data_disponivel) >= hoje());
  const tipos = [...new Set(futuros.flatMap((h) => (!h.servico || h.servico === 'Ambos' ? TIPOS_PADRAO : [h.servico])))];
  const opcoesTipo = tipos.length ? tipos : TIPOS_PADRAO;
  // Só horários futuros, com vaga e do tipo escolhido — TODAS as datas disponíveis
  const livres = futuros.filter((h) => tipo && (!h.servico || h.servico === 'Ambos' || h.servico === tipo));
  const datas = [...new Set(livres.map((h) => soData(h.data_disponivel)))].sort();
  const horas = [...new Set(livres.filter((h) => soData(h.data_disponivel) === data).map((h) => soHora(h.horario)))].sort();

  function mudarTipo(t) {
    setTipo(t);
    setData(null);
    setHora(null);
  }

  async function anexar() {
    try {
      const arquivo = await escolherArquivo();
      if (arquivo) setExame(arquivo);
    } catch (e) {
      Alert.alert('Arquivo', e.message);
    }
  }

  async function solicitar() {
    const slot = livres.find((h) => soData(h.data_disponivel) === data && soHora(h.horario) === hora);
    const observacoes = `[Atendimento: ${tipo}]${obs.trim() ? ` ${obs.trim()}` : ''}`;
    if (observacoes.length > LIMITES.mensagem) return Alert.alert('Atenção', `As observações podem ter no máximo ${LIMITES.mensagem} caracteres.`);
    setEnviando(true);
    try {
      // Igual ao sistema web: os segundos do horário carregam o número de vagas já ocupadas
      const ocupadas = String(parseInt(slot?.ocupacoes || '0', 10)).padStart(2, '0');
      const criado = await paciente.criarAgendamento({
        data_consulta: data,
        horario: `${hora}:${ocupadas}`,
        observacoes,
        id_profissional: slot?.id_profissional,
      });
      // exame anexado ao pedido (o sistema web registra no trâmite da consulta)
      if (exame && criado?.id_agendamento) {
        await paciente.enviarDocumento({ ...exame, id_agendamento: criado.id_agendamento });
      }
      setEnviado(true);
    } catch (e) {
      Alert.alert('Não foi possível solicitar', e.message);
    } finally {
      setEnviando(false);
    }
  }

  function novo() {
    setEnviado(false);
    setData(null);
    setHora(null);
    setObs('');
    setExame(null);
    tentarDeNovo();
  }

  if (enviado) {
    return (
      <Tela>
        <View style={styles.sucesso}>
          <Ionicons name="checkmark-circle" size={88} color={cores.marca.destaque} />
          <Text style={texto.titulo}>Solicitação enviada!</Text>
          <Text style={[texto.corpo, { textAlign: 'center' }]}>Seu agendamento está aguardando a validação da profissional.</Text>
        </View>
        <Cartao>
          <Text style={texto.corpo}>Atendimento: {tipo}</Text>
          <Text style={texto.corpo}>
            Data: {diaDaSemana(data)}, {dataBR(data)}
          </Text>
          <Text style={texto.corpo}>Horário: {hora}</Text>
        </Cartao>
        <Botao rotulo="Ver minhas consultas" onPress={() => { novo(); navigation.navigate('Inicio'); }} />
        <Botao rotulo="Novo agendamento" variante="texto" onPress={novo} />
      </Tela>
    );
  }

  return (
    <Tela titulo="Agendar consulta" subtitulo="Escolha o tipo, a data e um dos horários liberados pela profissional." aoAtualizar={recarregar} atualizando={atualizando}>
      <Text style={texto.subtitulo}>Tipo de atendimento</Text>
      {!tipo ? <Text style={texto.legenda}>Escolha o tipo para ver as datas disponíveis.</Text> : null}
      <Opcoes opcoes={opcoesTipo} valor={tipo} aoMudar={mudarTipo} />

      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      {!carregando && !erro && tipo && datas.length === 0 ? <Vazio mensagem="Nenhum horário liberado no momento. Puxe para atualizar ou fale com a clínica." icone="time-outline" /> : null}

      {datas.length > 0 ? (
        <>
          <Text style={texto.subtitulo}>Datas disponíveis</Text>
          <Datas datas={datas} valor={data} aoMudar={(d) => { setData(d); setHora(null); }} />
        </>
      ) : null}

      {data ? (
        <>
          <Text style={texto.subtitulo}>Horários disponíveis</Text>
          <Opcoes opcoes={horas} valor={hora} aoMudar={setHora} colunas={3} />
        </>
      ) : null}

      <Campo rotulo="Observações" value={obs} onChangeText={setObs} placeholder="Conte o que está sentindo…" multiline maxLength={1900} />

      <Botao rotulo={exame ? `Exame anexado: ${exame.nome_arquivo}` : 'Anexar exame ou laudo (opcional)'} variante="secundario" onPress={anexar} />

      <Botao rotulo="Solicitar agendamento" desabilitado={!tipo || !data || !hora} carregando={enviando} onPress={solicitar} />
      <Text style={[texto.legenda, { textAlign: 'center' }]}>Sua solicitação passa pela validação da profissional.</Text>
    </Tela>
  );
}

const styles = StyleSheet.create({
  sucesso: { alignItems: 'center', gap: espaco.md, marginTop: espaco.xxl },
});
