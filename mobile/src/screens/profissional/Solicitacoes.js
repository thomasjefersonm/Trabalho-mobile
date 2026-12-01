import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AnaliseLaudo, Botao, Campo, Cartao, Carregando, ErroCarregar, Tela, Vazio } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, raio, texto } from '../../theme';
import { dataBR, soHora } from '../../utils/formatar';

function CartaoSolicitacao({ s, navigation, aoMudar }) {
  const [modo, setModo] = useState(null); // 'ajuste' | 'negar'
  const [motivo, setMotivo] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function responder(status, justificativa) {
    if (status !== 'Aprovado' && (justificativa.trim().length < 5 || justificativa.trim().length > 1000)) {
      return Alert.alert('Atenção', 'Escreva o motivo para o paciente (de 5 a 1000 caracteres).');
    }
    setOcupado(true);
    try {
      await prof.responderSolicitacao(s.id_solicitacao, status, justificativa?.trim());
      aoMudar();
    } catch (e) {
      Alert.alert('Erro', e.message);
      setOcupado(false);
    }
  }

  const abrirDetalhes = () =>
    navigation.navigate('DetalheConsulta', {
      consulta: { id_agendamento: s.id_solicitacao, id_paciente: s.id_paciente, nome_paciente: s.nome_paciente, telefone_paciente: s.telefone_paciente, data_consulta: s.data_consulta, horario: s.horario, status: s.status, observacoes: s.descricao },
    });

  return (
    <Cartao>
      <Text style={texto.subtitulo}>{s.nome_paciente}</Text>
      <Text style={texto.legenda}>
        {dataBR(s.data_consulta)} · {soHora(s.horario)} {s.telefone_paciente ? `· ${s.telefone_paciente}` : ''}
      </Text>
      <View style={styles.obs}>
        <Text style={texto.corpo}>{s.descricao || 'Sem observações.'}</Text>
      </View>
      <AnaliseLaudo idAgendamento={s.id_solicitacao} />

      {modo ? (
        <View style={{ gap: 10 }}>
          <Campo
            rotulo={modo === 'negar' ? 'Motivo da negativa (o paciente vai ver)' : 'O que você precisa saber? (o paciente vai ver)'}
            value={motivo}
            onChangeText={setMotivo}
            multiline
            maxLength={1000}
            placeholder={modo === 'negar' ? 'Ex.: Não atendo esse tipo de caso.' : 'Ex.: Há quanto tempo sente a dor? Tem exames?'}
          />
          <Text style={texto.legenda}>{motivo.trim().length}/1000 · mínimo 5 caracteres</Text>
          <Botao
            rotulo={modo === 'negar' ? 'Negar solicitação' : 'Enviar pedido de ajuste'}
            variante={modo === 'negar' ? 'perigo' : 'primario'}
            carregando={ocupado}
            onPress={() => responder(modo === 'negar' ? 'Negado' : 'Pendente', motivo)}
          />
          <Botao rotulo="Voltar" variante="texto" onPress={() => { setModo(null); setMotivo(''); }} />
        </View>
      ) : (
        <>
          <View style={styles.acoes}>
            <View style={{ flex: 1 }}>
              <Botao rotulo="Aprovar" carregando={ocupado} onPress={() => responder('Aprovado', '')} />
            </View>
            <View style={{ flex: 1 }}>
              <Botao rotulo="Pedir ajuste" variante="secundario" onPress={() => setModo('ajuste')} />
            </View>
          </View>
          <View style={styles.acoes}>
            <View style={{ flex: 1 }}>
              <Botao rotulo="Ver detalhes" variante="texto" onPress={abrirDetalhes} />
            </View>
            <View style={{ flex: 1 }}>
              <Botao rotulo="Negar" variante="perigo" onPress={() => setModo('negar')} />
            </View>
          </View>
        </>
      )}
    </Cartao>
  );
}

export default function Solicitacoes({ navigation }) {
  const { dados, carregando, erro, atualizando, recarregar, tentarDeNovo } = useCarregar(() => prof.listarSolicitacoes(), []);

  return (
    <Tela titulo="Solicitações" subtitulo={`${dados.length} pedidos aguardando sua análise.`} aoAtualizar={recarregar} atualizando={atualizando}>
      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      {!carregando && !erro && dados.length === 0 ? <Vazio mensagem="Nenhuma solicitação pendente." icone="checkmark-done-outline" /> : null}
      {dados.map((s) => (
        <CartaoSolicitacao key={s.id_solicitacao} s={s} navigation={navigation} aoMudar={tentarDeNovo} />
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  obs: { backgroundColor: cores.fundo.app, borderRadius: raio.sm, padding: 12 },
  acoes: { flexDirection: 'row', gap: 8 },
});
