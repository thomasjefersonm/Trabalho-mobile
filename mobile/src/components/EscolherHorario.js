import { useMemo } from 'react';
import { Text } from 'react-native';

import { useCarregar } from '../hooks';
import * as prof from '../services/profissional';
import { cores, texto } from '../theme';
import { dataBR, diaDaSemana, hoje, soData, soHora } from '../utils/formatar';

import { Carregando } from './Estados';
import { Datas } from './Datas';
import { Opcoes } from './Opcoes';

/**
 * Escolha de data e horário pela agenda real da profissional:
 * só aparecem dias com horário livre (o expediente já vem sem os bloqueios) e, no dia escolhido, os horários com vaga.
 */
export function EscolherHorario({ data, hora, aoMudar }) {
  const agenda = useCarregar(() => prof.listarDisponibilidade(), []);
  const slots = useCarregar(() => (data ? prof.slotsDoDia(data) : Promise.resolve([])), [], [data]);

  const datas = useMemo(
    () => [...new Set(agenda.dados.map((h) => soData(h.data_disponivel)).filter((d) => d >= hoje()))].sort(),
    [agenda.dados],
  );
  const agora = new Date().toTimeString().slice(0, 5);
  const horas = slots.dados.filter((s) => !s.ocupado).map((s) => soHora(s.horario)).filter((h) => data !== hoje() || h > agora);

  return (
    <>
      <Text style={texto.subtitulo}>Datas disponíveis</Text>
      {agenda.carregando ? <Carregando /> : null}
      {!agenda.carregando && datas.length === 0 ? (
        <Text style={[texto.corpo, { color: cores.texto.suave }]}>Não há datas com horário livre. Confira o expediente em Gerenciar agenda.</Text>
      ) : (
        <Datas datas={datas} valor={data} aoMudar={(d) => aoMudar(d, null)} />
      )}
      {data ? (
        <>
          <Text style={texto.subtitulo}>
            Horários de {diaDaSemana(data).toLowerCase()}, {dataBR(data)}
          </Text>
          {slots.carregando ? <Carregando /> : null}
          {!slots.carregando && horas.length === 0 ? <Text style={[texto.corpo, { color: cores.texto.suave }]}>Sem horários livres neste dia.</Text> : null}
          {horas.length > 0 ? <Opcoes opcoes={horas} valor={hora} aoMudar={(h) => aoMudar(data, h)} colunas={3} /> : null}
        </>
      ) : null}
    </>
  );
}
