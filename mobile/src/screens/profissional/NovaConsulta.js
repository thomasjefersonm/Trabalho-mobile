import { useMemo, useState } from 'react';
import { Alert, Text } from 'react-native';

import { Botao, Campo, Cartao, Carregando, EscolherHorario, Tela } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, texto } from '../../theme';
import { soData } from '../../utils/formatar';
import { LIMITES } from '../../utils/validar';

/**
 * A profissional agenda uma consulta para um paciente.
 *  - A busca de paciente só mostra resultados depois que ela digita (a lista não aparece sozinha).
 *  - As datas vêm da agenda: só aparecem dias com horário livre (expediente já sem os bloqueios).
 */
export default function NovaConsulta({ navigation, route }) {
  const [paciente, setPaciente] = useState(route.params?.paciente || null);
  const [busca, setBusca] = useState('');
  const [data, setData] = useState(route.params?.data ? soData(route.params.data) : null);
  const [hora, setHora] = useState(null);
  const [obs, setObs] = useState('');
  const [salvando, setSalvando] = useState(false);

  const termo = busca.trim();
  const pacientes = useCarregar(() => (route.params?.paciente ? Promise.resolve([]) : prof.listarPacientes()), []);
  // Resultados só quando há texto digitado (mínimo 2 letras)
  const resultados = useMemo(() => {
    if (termo.length < 2) return [];
    const t = termo.toLowerCase();
    return pacientes.dados.filter((p) => p.nome.toLowerCase().includes(t)).slice(0, 8);
  }, [termo, pacientes.dados]);

  async function salvar() {
    if (!paciente) return Alert.alert('Atenção', 'Escolha o paciente.');
    if (!data) return Alert.alert('Atenção', 'Escolha uma das datas disponíveis.');
    if (!hora) return Alert.alert('Atenção', 'Escolha um horário.');
    if (obs.length > LIMITES.mensagem) return Alert.alert('Atenção', `As observações podem ter no máximo ${LIMITES.mensagem} caracteres.`);
    setSalvando(true);
    try {
      const criado = await prof.criarAgendamento({ id_paciente: paciente.id_paciente, data_consulta: data, horario: hora, observacoes: obs.trim() });
      // A consulta marcada pela própria profissional já fica confirmada
      if (criado?.id_agendamento) await prof.confirmarAgendamento(criado.id_agendamento).catch(() => null);
      Alert.alert('Pronto', 'Consulta agendada.');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Não foi possível agendar', e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Tela voltar titulo="Nova consulta" subtitulo="Agende diretamente para um paciente.">
      {paciente ? (
        <Cartao>
          <Text style={texto.legenda}>Paciente</Text>
          <Text style={texto.subtitulo}>{paciente.nome}</Text>
          {!route.params?.paciente ? <Botao rotulo="Trocar paciente" variante="texto" onPress={() => { setPaciente(null); setBusca(''); }} /> : null}
        </Cartao>
      ) : (
        <>
          <Campo rotulo="Buscar paciente" value={busca} onChangeText={setBusca} placeholder="Digite o nome do paciente" maxLength={100} autoCapitalize="words" />
          {pacientes.carregando && termo.length >= 2 ? <Carregando /> : null}
          {resultados.map((p) => (
            <Cartao key={p.id_paciente} onPress={() => setPaciente(p)}>
              <Text style={texto.subtitulo}>{p.nome}</Text>
            </Cartao>
          ))}
          {termo.length >= 2 && !pacientes.carregando && resultados.length === 0 ? <Text style={[texto.corpo, { color: cores.texto.suave }]}>Nenhum paciente encontrado.</Text> : null}
        </>
      )}

      <EscolherHorario data={data} hora={hora} aoMudar={(d, h) => { setData(d); setHora(h); }} />

      <Campo rotulo="Observações" value={obs} onChangeText={setObs} multiline maxLength={LIMITES.mensagem} />
      <Botao rotulo="Agendar" onPress={salvar} carregando={salvando} desabilitado={!paciente || !data || !hora} />
    </Tela>
  );
}
