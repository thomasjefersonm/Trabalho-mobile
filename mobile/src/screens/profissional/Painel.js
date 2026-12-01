import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Carregando, ErroCarregar, SeloStatus, Tela, Vazio } from '../../components';
import { useSessao } from '../../contexts/Sessao';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, espaco, raio, texto } from '../../theme';
import { hoje, soHora } from '../../utils/formatar';

export default function Painel({ navigation }) {
  const { usuario, sair } = useSessao();
  const resumo = useCarregar(() => prof.painel(usuario.id), null);
  const agenda = useCarregar(() => prof.listarAgendamentos({ data: hoje() }), []);

  function confirmarSaida() {
    Alert.alert('Sair da conta', 'Deseja sair do aplicativo?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: sair },
    ]);
  }

  const r = resumo.dados || {};
  const indicadores = [
    { valor: r.consultas_hoje ?? 0, rotulo: 'Consultas hoje', aba: 'Agenda' },
    { valor: r.total_pacientes ?? 0, rotulo: 'Pacientes', aba: 'Pacientes' },
    { valor: r.solicitacoes_pendentes ?? 0, rotulo: 'Solicitações', aba: 'Solicitacoes' },
  ];
  const doDia = [...agenda.dados].filter((a) => a.status !== 'Cancelado').sort((a, b) => String(a.horario).localeCompare(String(b.horario)));

  const perfilBotao = (
    <Pressable onPress={() => navigation.navigate('PerfilProfissional')} accessibilityRole="button" accessibilityLabel="Meu perfil" style={styles.perfil}>
      <Ionicons name="person-circle-outline" size={30} color={cores.marca.primaria} />
    </Pressable>
  );

  return (
    <Tela
      titulo={`Olá, ${(usuario.nome || 'Luana').split(' ')[0]}!`}
      subtitulo="Seja bem-vinda ao seu sistema de gestão clínica."
      acao={perfilBotao}
      aoAtualizar={() => { resumo.recarregar(); agenda.recarregar(); }}
      atualizando={agenda.atualizando}
    >
      {resumo.erro ? <ErroCarregar mensagem={resumo.erro} aoTentar={resumo.tentarDeNovo} /> : null}
      <View style={styles.indicadores}>
        {indicadores.map((i, n) => (
          <Cartao key={i.rotulo} style={[styles.indicador, n === 0 && styles.indicadorAtivo]} onPress={() => navigation.navigate(i.aba)}>
            <Text style={[styles.numero, n === 0 && { color: cores.texto.inverso }]}>{i.valor}</Text>
            <Text style={[texto.legenda, n === 0 && { color: cores.marca.suave }]}>{i.rotulo}</Text>
          </Cartao>
        ))}
      </View>

      <Cartao style={styles.copiloto} onPress={() => navigation.navigate('Copiloto')}>
        <Ionicons name="sparkles" size={24} color={cores.marca.primaria} />
        <View style={{ flex: 1 }}>
          <Text style={[texto.subtitulo, { color: cores.marca.escura }]}>Copiloto clínico</Text>
          <Text style={texto.legenda}>Tire dúvidas de casos com apoio da IA</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={cores.marca.primaria} />
      </Cartao>

      {[
        { rotulo: 'Histórico de atendimentos', icone: 'time-outline', tela: 'HistoricoAtendimentos' },
        { rotulo: 'Relatórios', icone: 'bar-chart-outline', tela: 'Relatorios' },
        { rotulo: 'Gerenciar agenda (bloqueios)', icone: 'lock-closed-outline', tela: 'GerenciarAgenda' },
      ].map((a) => (
        <Cartao key={a.tela} style={styles.linha} onPress={() => navigation.navigate(a.tela)}>
          <Ionicons name={a.icone} size={22} color={cores.marca.primaria} />
          <Text style={[texto.subtitulo, { flex: 1 }]}>{a.rotulo}</Text>
          <Ionicons name="chevron-forward" size={18} color={cores.texto.desabilitado} />
        </Cartao>
      ))}

      <Text style={texto.subtitulo}>Agenda de hoje</Text>
      {agenda.carregando ? <Carregando /> : null}
      {agenda.erro ? <ErroCarregar mensagem={agenda.erro} aoTentar={agenda.tentarDeNovo} /> : null}
      {!agenda.carregando && !agenda.erro && doDia.length === 0 ? <Vazio mensagem="Nenhuma consulta para hoje." icone="sunny-outline" /> : null}
      {doDia.map((a) => (
        <Cartao key={a.id_agendamento} style={styles.linha} onPress={() => navigation.navigate('DetalheConsulta', { consulta: a })}>
          <Text style={styles.hora}>{soHora(a.horario)}</Text>
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo}>{a.nome_paciente}</Text>
            <Text style={texto.legenda} numberOfLines={1}>{a.observacoes || 'Consulta'}</Text>
          </View>
          <SeloStatus status={a.status} />
        </Cartao>
      ))}

      <Botao rotulo="Sair da conta" variante="texto" onPress={confirmarSaida} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  perfil: { padding: 2 },
  indicadores: { flexDirection: 'row', gap: espaco.md },
  indicador: { flex: 1 },
  indicadorAtivo: { backgroundColor: cores.marca.primaria, borderColor: cores.marca.primaria },
  numero: { fontSize: 22, fontWeight: '700', color: cores.texto.principal },
  copiloto: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: cores.marca.fundoSuave, borderColor: cores.marca.suave, borderRadius: raio.xl },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hora: { fontSize: 14, fontWeight: '700', color: cores.marca.primaria },
});
