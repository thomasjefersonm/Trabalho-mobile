import { useState } from 'react';
import { Text } from 'react-native';

import { Cartao, Carregando, ErroCarregar, FiltroMes, Tela, Vazio, valorDoMes } from '../../components';
import { useCarregar } from '../../hooks';
import * as paciente from '../../services/paciente';
import { cores, texto } from '../../theme';
import { dataBR, soHora } from '../../utils/formatar';

export default function HistoricoPaciente() {
  const [mes, setMes] = useState('Todos');
  const { dados, carregando, erro, atualizando, recarregar, tentarDeNovo } = useCarregar(() => paciente.historico(), []);

  const filtro = valorDoMes(mes);
  const lista = dados.filter((h) => !filtro || String(h.data_consulta || h.data_registro).slice(0, 7) === filtro);

  return (
    <Tela voltar titulo="Histórico de atendimentos" subtitulo="Suas consultas realizadas e a evolução registrada." aoAtualizar={recarregar} atualizando={atualizando}>
      <FiltroMes valor={mes} aoMudar={setMes} />
      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      {!carregando && !erro && lista.length === 0 ? <Vazio mensagem="Ainda não há atendimentos registrados." icone="time-outline" /> : null}

      {lista.map((h) => (
        <Cartao key={h.id_historico}>
          <Text style={texto.subtitulo}>
            {dataBR(h.data_consulta || h.data_registro)} {h.horario ? `· ${soHora(h.horario)}` : ''}
          </Text>
          {h.diagnostico ? <Text style={[texto.corpo, { color: cores.marca.escura, fontWeight: '600' }]}>{h.diagnostico}</Text> : null}
          {h.descricao ? <Text style={texto.corpo}>{h.descricao}</Text> : null}
          {h.prescricao ? <Text style={texto.legenda}>Prescrição: {h.prescricao}</Text> : null}
        </Cartao>
      ))}
    </Tela>
  );
}
