import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Carregando, ErroCarregar, FiltroMes, Opcoes, SeloConsulta, SeloStatus, Tela, Vazio, valorDoMes } from '../../components';
import { useSessao } from '../../contexts/Sessao';
import { useCarregar } from '../../hooks';
import * as paciente from '../../services/paciente';
import { cores, espaco, raio, texto } from '../../theme';
import { dia, diaDaSemana, ehNegada, hoje, mes, separarObservacao, soData, soHora, somenteNumeros } from '../../utils/formatar';

function CartaoConsulta({ consulta, precisaDeVoce, aoAbrir }) {
  const data = soData(consulta.data_consulta);
  const { tipo, texto: queixa } = separarObservacao(consulta.observacoes);
  return (
    <Cartao onPress={aoAbrir}>
      <View style={styles.consulta}>
        <View style={styles.data}>
          <Text style={styles.dataDia}>{dia(data)}</Text>
          <Text style={styles.dataMes}>{mes(data)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={texto.subtitulo}>{tipo || 'Consulta'}</Text>
          <Text style={texto.legenda}>
            {diaDaSemana(data)} · {soHora(consulta.horario)}
          </Text>
          {queixa ? (
            <Text style={texto.legenda} numberOfLines={1}>
              {queixa}
            </Text>
          ) : null}
        </View>
        <SeloConsulta consulta={consulta} />
      </View>
      {precisaDeVoce ? (
        <View style={styles.aviso}>
          <Ionicons name="alert-circle-outline" size={18} color={cores.alerta.texto} />
          <Text style={styles.avisoTexto}>Esta consulta precisa de uma ação sua. Toque para ver.</Text>
        </View>
      ) : null}
    </Cartao>
  );
}

const FILTROS = ['Todas', 'Precisam de você', 'Em aberto', 'Finalizadas'];

export default function Inicio({ navigation }) {
  const { usuario } = useSessao();
  const { dados: consultas, carregando, erro, atualizando, recarregar, tentarDeNovo } = useCarregar(() => paciente.listarAgendamentos(), []);
  const { dados: tramites } = useCarregar(() => paciente.tramites().catch(() => []), []);
  const [mesFiltro, setMesFiltro] = useState('Todos');
  const [filtro, setFiltro] = useState('Todas');
  const { dados: clinica } = useCarregar(() => paciente.clinica().catch(() => null), null);

  const primeiroNome = (usuario?.nome ?? 'Paciente').split(' ')[0];
  const mesValor = valorDoMes(mesFiltro);

  // A profissional pediu mais informações no atendimento e ainda não houve resposta
  const aguardandoResposta = (c) => {
    const lista = tramites.filter((x) => String(x.id_agendamento) === String(c.id_agendamento)).sort((a, b) => new Date(a.criado_em) - new Date(b.criado_em) || a.numero_tramite - b.numero_tramite);
    return lista.length > 0 && lista[lista.length - 1].tipo === 'mais_informacoes' && ['Agendado', 'Pendente', 'Confirmado'].includes(c.status);
  };
  const precisaDeVoce = (c) => c.status === 'Pendente' || ehNegada(c) || aguardandoResposta(c);

  // Cancelamentos comuns ficam fora; as negadas aparecem (o paciente decide o que fazer)
  let lista = consultas.filter((c) => c.status !== 'Cancelado' || ehNegada(c)).filter((c) => !mesValor || soData(c.data_consulta).slice(0, 7) === mesValor);
  if (filtro === 'Precisam de você') lista = lista.filter(precisaDeVoce);
  if (filtro === 'Em aberto') lista = lista.filter((c) => ['Agendado', 'Pendente', 'Confirmado'].includes(c.status));
  if (filtro === 'Finalizadas') lista = lista.filter((c) => c.status === 'Finalizado');
  const ordenadas = [...lista].sort((a, b) => Number(precisaDeVoce(b)) - Number(precisaDeVoce(a)) || (soData(b.data_consulta) + b.horario).localeCompare(soData(a.data_consulta) + a.horario));
  const total = consultas.filter(precisaDeVoce).length;
  const proxima = [...consultas]
    .filter((c) => c.status === 'Confirmado' && soData(c.data_consulta) >= hoje())
    .sort((a, b) => (soData(a.data_consulta) + a.horario).localeCompare(soData(b.data_consulta) + b.horario))[0];

  function abrirWhatsapp() {
    const numero = somenteNumeros(clinica?.telefone);
    if (!numero) return Alert.alert('Contato indisponível', 'Veja os contatos da clínica na aba Perfil.');
    Linking.openURL(`https://wa.me/55${numero}`);
  }

  const atalhos = [
    { rotulo: 'Agendar', icone: 'calendar-outline', aba: 'Agendar' },
    { rotulo: 'Documentos', icone: 'folder-outline', aba: 'Documentos' },
    { rotulo: 'Pagamentos', icone: 'card-outline', aba: 'Financeiro' },
  ];

  return (
    <Tela titulo={`Olá, ${primeiroNome}`} subtitulo="Acompanhe suas sessões e agendamentos." aoAtualizar={recarregar} atualizando={atualizando}>
      {proxima ? (
        <View style={styles.destaque}>
          <View style={styles.linhaEntre}>
            <Text style={styles.rotuloDestaque}>PRÓXIMA SESSÃO</Text>
            <SeloStatus status={proxima.status} />
          </View>
          <Text style={styles.tituloDestaque}>Consulta confirmada</Text>
          <Text style={styles.metaDestaque}>
            {diaDaSemana(proxima.data_consulta)}, {dia(proxima.data_consulta)} {mes(proxima.data_consulta).toLowerCase()} · {soHora(proxima.horario)}
          </Text>
        </View>
      ) : null}

      <View style={styles.atalhos}>
        {atalhos.map((a) => (
          <Cartao key={a.rotulo} style={styles.atalho} onPress={() => navigation.navigate(a.aba)}>
            <Ionicons name={a.icone} size={22} color={cores.marca.primaria} />
            <Text style={styles.atalhoTexto}>{a.rotulo}</Text>
          </Cartao>
        ))}
      </View>

      {total > 0 ? (
        <View style={styles.aviso}>
          <Ionicons name="notifications-outline" size={18} color={cores.alerta.texto} />
          <Text style={styles.avisoTexto}>{total === 1 ? '1 consulta precisa' : `${total} consultas precisam`} de uma ação sua.</Text>
        </View>
      ) : null}
      <Botao rotulo="Falar com a clínica no WhatsApp" variante="secundario" onPress={abrirWhatsapp} />

      <Text style={texto.subtitulo}>Minhas consultas</Text>
      <Opcoes opcoes={FILTROS} valor={filtro} aoMudar={setFiltro} colunas={2} />
      <FiltroMes valor={mesFiltro} aoMudar={setMesFiltro} />
      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      {!carregando && !erro && ordenadas.length === 0 ? <Vazio mensagem="Você ainda não tem consultas. Toque em Agendar para solicitar a primeira." icone="calendar-outline" /> : null}
      {ordenadas.map((c) => (
        <CartaoConsulta key={c.id_agendamento} consulta={c} precisaDeVoce={precisaDeVoce(c)} aoAbrir={() => navigation.navigate('DetalheConsultaPaciente', { consulta: c })} />
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  destaque: { backgroundColor: cores.marca.primaria, borderRadius: raio.xl, padding: espaco.xl, gap: espaco.sm },
  linhaEntre: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rotuloDestaque: { fontSize: 11, fontWeight: '600', color: cores.marca.suave },
  tituloDestaque: { fontSize: 22, fontWeight: '700', color: cores.texto.inverso },
  metaDestaque: { fontSize: 13, color: cores.texto.inverso },
  atalhos: { flexDirection: 'row', gap: espaco.md },
  atalho: { flex: 1, alignItems: 'center', paddingVertical: espaco.lg },
  atalhoTexto: { fontSize: 12, fontWeight: '600', color: cores.texto.principal },
  aviso: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: raio.md, backgroundColor: cores.alerta.fundo },
  avisoTexto: { flex: 1, fontSize: 12, lineHeight: 18, color: cores.alerta.texto },
  consulta: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  data: { backgroundColor: cores.marca.fundoSuave, borderRadius: raio.sm, paddingVertical: 8, paddingHorizontal: 12, alignItems: 'center' },
  dataDia: { fontSize: 18, fontWeight: '700', color: cores.marca.primaria },
  dataMes: { fontSize: 10, fontWeight: '600', color: cores.marca.primaria },
});
