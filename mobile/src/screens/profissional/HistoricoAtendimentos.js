import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Cartao, Carregando, ErroCarregar, Selo, Tela, Vazio } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, raio, texto } from '../../theme';
import { dataBR, reais, soHora } from '../../utils/formatar';

/** Histórico de todos os atendimentos realizados (sessões registradas), com busca por paciente. */
export default function HistoricoAtendimentos({ navigation }) {
  const [busca, setBusca] = useState('');
  const { dados, carregando, erro, atualizando, recarregar, tentarDeNovo } = useCarregar(() => prof.listarSessoes(), []);

  const termo = busca.trim().toLowerCase();
  const lista = [...dados]
    .filter((s) => !termo || String(s.nome_paciente || '').toLowerCase().includes(termo))
    .sort((a, b) => String(b.data_sessao).localeCompare(String(a.data_sessao)));

  return (
    <Tela voltar titulo="Histórico" subtitulo={`${dados.length} atendimentos registrados`} aoAtualizar={recarregar} atualizando={atualizando}>
      <View style={styles.busca}>
        <TextInput value={busca} onChangeText={setBusca} placeholder="Buscar paciente" placeholderTextColor={cores.texto.desabilitado} style={{ fontSize: 14, color: cores.texto.principal }} />
      </View>
      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      {!carregando && !erro && lista.length === 0 ? <Vazio mensagem="Nenhum atendimento encontrado." icone="time-outline" /> : null}
      {lista.map((s) => (
        <Cartao key={s.id_sessao} onPress={s.id_paciente ? () => navigation.navigate('FichaPaciente', { id: s.id_paciente }) : undefined} style={{ gap: 4 }}>
          <Text style={texto.subtitulo}>{s.nome_paciente || 'Paciente'}</Text>
          <Text style={texto.legenda}>
            Sessão {s.numero_sessao || 1} · {dataBR(s.data_sessao)} {s.hora_sessao ? soHora(s.hora_sessao) : ''}
          </Text>
          {s.descricao_realizada ? <Text style={texto.corpo} numberOfLines={3}>{s.descricao_realizada}</Text> : null}
          <View style={styles.rodape}>
            <Text style={{ fontWeight: '700', color: cores.marca.primaria }}>{reais(s.valor_sessao)}</Text>
            {s.status_pagamento === 'Pago' ? <Selo texto="Pago" fundo={cores.marca.suave} cor={cores.marca.escura} /> : <Selo texto="Pendente" fundo={cores.alerta.fundo} cor={cores.alerta.texto} />}
          </View>
        </Cartao>
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  busca: { borderWidth: 1, borderColor: cores.borda, borderRadius: raio.pill, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: cores.fundo.card },
  rodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
});
