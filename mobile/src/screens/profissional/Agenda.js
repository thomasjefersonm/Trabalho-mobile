import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Carregando, ErroCarregar, Opcoes, SeloStatus, Tela, Vazio } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, texto } from '../../theme';
import { dataBR, diaDaSemana, hoje, soData, soHora } from '../../utils/formatar';

function somarDias(iso, n) {
  const [a, m, d] = iso.split('-').map(Number);
  const nova = new Date(a, m - 1, d + n);
  const mm = String(nova.getMonth() + 1).padStart(2, '0');
  const dd = String(nova.getDate()).padStart(2, '0');
  return `${nova.getFullYear()}-${mm}-${dd}`;
}

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

/** Calendário do mês: um ponto marca os dias com consultas; tocar no dia abre a visão diária. */
function CalendarioMes({ data, aoEscolher }) {
  const [ano, mes] = data.split('-').map(Number);
  const [ref, setRef] = useState({ ano, mes });
  const { dados, carregando, erro, tentarDeNovo } = useCarregar(() => prof.calendario(ref.mes, ref.ano), [], [ref.mes, ref.ano]);

  const porDia = {};
  dados.forEach((a) => {
    const d = soData(a.data_consulta);
    porDia[d] = (porDia[d] || 0) + 1;
  });

  const primeiro = new Date(ref.ano, ref.mes - 1, 1).getDay();
  const total = new Date(ref.ano, ref.mes, 0).getDate();
  const celulas = [...Array(primeiro).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const mudarMes = (n) => {
    const d = new Date(ref.ano, ref.mes - 1 + n, 1);
    setRef({ ano: d.getFullYear(), mes: d.getMonth() + 1 });
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.navegador}>
        <Pressable onPress={() => mudarMes(-1)} accessibilityLabel="Mês anterior" style={styles.seta}>
          <Ionicons name="chevron-back" size={22} color={cores.marca.primaria} />
        </Pressable>
        <Text style={texto.subtitulo}>{MESES[ref.mes - 1]} de {ref.ano}</Text>
        <Pressable onPress={() => mudarMes(1)} accessibilityLabel="Próximo mês" style={styles.seta}>
          <Ionicons name="chevron-forward" size={22} color={cores.marca.primaria} />
        </Pressable>
      </View>
      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      <View style={styles.grade}>
        {SEMANA.map((l, i) => (
          <Text key={`s${i}`} style={styles.cabecalho}>{l}</Text>
        ))}
        {celulas.map((n, i) => {
          if (!n) return <View key={`v${i}`} style={styles.celula} />;
          const iso = `${ref.ano}-${String(ref.mes).padStart(2, '0')}-${String(n).padStart(2, '0')}`;
          const qtd = porDia[iso] || 0;
          const ehHoje = iso === hoje();
          return (
            <Pressable key={iso} onPress={() => aoEscolher(iso)} style={[styles.celula, ehHoje && styles.celulaHoje]} accessibilityLabel={`Dia ${n}, ${qtd} consultas`}>
              <Text style={{ color: ehHoje ? cores.texto.inverso : cores.texto.principal, fontWeight: qtd ? '700' : '400' }}>{n}</Text>
              {qtd ? <View style={[styles.ponto, ehHoje && { backgroundColor: cores.texto.inverso }]} /> : null}
            </Pressable>
          );
        })}
      </View>
      <Text style={texto.legenda}>{dados.length} consulta(s) no mês. Toque em um dia para ver os detalhes.</Text>
    </View>
  );
}

export default function Agenda({ navigation }) {
  const [data, setData] = useState(hoje());
  const [visao, setVisao] = useState('Dia');
  const { dados, carregando, erro, atualizando, recarregar, tentarDeNovo } = useCarregar(() => prof.listarAgendamentos({ data }), [], [data]);

  const lista = dados.filter((a) => a.status !== 'Cancelado').sort((a, b) => String(a.horario).localeCompare(String(b.horario)));

  return (
    <Tela titulo="Agenda" subtitulo="Acompanhe seus atendimentos e bloqueie o que não puder atender." aoAtualizar={recarregar} atualizando={atualizando}>
      <Opcoes opcoes={['Dia', 'Mês']} valor={visao} aoMudar={setVisao} />

      {visao === 'Mês' ? (
        <CalendarioMes data={data} aoEscolher={(iso) => { setData(iso); setVisao('Dia'); }} />
      ) : (
      <>
      <View style={styles.navegador}>
        <Pressable onPress={() => setData(somarDias(data, -1))} accessibilityLabel="Dia anterior" style={styles.seta}>
          <Ionicons name="chevron-back" size={22} color={cores.marca.primaria} />
        </Pressable>
        <Pressable onPress={() => setData(hoje())} style={{ alignItems: 'center' }} accessibilityLabel="Voltar para hoje">
          <Text style={texto.subtitulo}>{diaDaSemana(data)} · {dataBR(data)}</Text>
          <Text style={texto.legenda}>{data === hoje() ? 'Hoje' : 'Toque para voltar a hoje'}</Text>
        </Pressable>
        <Pressable onPress={() => setData(somarDias(data, 1))} accessibilityLabel="Próximo dia" style={styles.seta}>
          <Ionicons name="chevron-forward" size={22} color={cores.marca.primaria} />
        </Pressable>
      </View>

      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      {!carregando && !erro && lista.length === 0 ? <Vazio mensagem="Nenhuma consulta neste dia." icone="calendar-outline" /> : null}

      {lista.map((a) => (
        <View key={a.id_agendamento} style={styles.linha}>
          <Text style={styles.hora}>{soHora(a.horario)}</Text>
          <Cartao style={styles.slot} onPress={() => navigation.navigate('DetalheConsulta', { consulta: a })}>
            <Text style={texto.subtitulo}>{a.nome_paciente}</Text>
            <Text style={texto.legenda} numberOfLines={1}>{a.observacoes || 'Consulta'}</Text>
            <SeloStatus status={a.status} />
          </Cartao>
        </View>
      ))}
      </>
      )}

      <Botao rotulo="+ Nova consulta" onPress={() => navigation.navigate('NovaConsulta', { data })} />
      <Botao rotulo="Bloquear este dia" variante="secundario" onPress={() => navigation.navigate('GerenciarAgenda', { aba: 'Bloqueios', data })} />
      <Botao rotulo="Gerenciar agenda (expediente e bloqueios)" variante="texto" onPress={() => navigation.navigate('GerenciarAgenda')} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  navegador: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  seta: { padding: 8 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hora: { width: 48, fontSize: 13, fontWeight: '600', color: cores.texto.secundario },
  slot: { flex: 1 },
  grade: { flexDirection: 'row', flexWrap: 'wrap' },
  cabecalho: { width: '14.28%', textAlign: 'center', fontSize: 12, fontWeight: '600', color: cores.texto.suave, paddingBottom: 6 },
  celula: { width: '14.28%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  celulaHoje: { backgroundColor: cores.marca.primaria },
  ponto: { width: 5, height: 5, borderRadius: 3, backgroundColor: cores.marca.primaria, marginTop: 2 },
});
