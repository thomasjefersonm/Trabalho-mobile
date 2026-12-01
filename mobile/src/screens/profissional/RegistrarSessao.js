import { useState } from 'react';
import { Alert, Text } from 'react-native';

import { Botao, Campo, Cartao, EscolherHorario, Opcoes, Tela } from '../../components';
import * as prof from '../../services/profissional';
import { texto } from '../../theme';
import { dataBR, FORMAS_PAGAMENTO, hoje, paraNumero, soData, soHora } from '../../utils/formatar';
import { LIMITES } from '../../utils/validar';

const FORMAS = FORMAS_PAGAMENTO;
const QUANDO = ['Pago na sessão', 'Pago após a sessão', 'Pagar depois'];

// soma dias a uma data ISO (aaaa-mm-dd) sem depender de fuso horário
function somarDias(iso, dias) {
  const [a, m, d] = iso.split('-').map(Number);
  const data = new Date(Date.UTC(a, m - 1, d + dias));
  return data.toISOString().slice(0, 10);
}

/**
 * Registra a sessão realizada (mesmo fluxo do sistema web):
 * POST /api/sessao e, se marcado, reagenda a próxima sessão.
 */
export default function RegistrarSessao({ navigation, route }) {
  const consulta = route.params?.consulta;
  const paciente = route.params.paciente;

  const [descricao, setDescricao] = useState('');
  const [interna, setInterna] = useState('');
  const [prescricao, setPrescricao] = useState('');
  const [medicamentos, setMedicamentos] = useState('');
  const [orientacoes, setOrientacoes] = useState('');
  const [valor, setValor] = useState('');
  const [forma, setForma] = useState('PIX');
  const [quando, setQuando] = useState('Pagar depois');
  const [reagendar, setReagendar] = useState(false);
  const [dataNova, setDataNova] = useState(null);
  const [horaNova, setHoraNova] = useState(null);
  const [salvando, setSalvando] = useState(false);

  function proximaSemana() {
    if (!consulta) return Alert.alert('Atenção', 'Dados da sessão atual não encontrados.');
    setReagendar(true);
    setDataNova(somarDias(soData(consulta.data_consulta), 7));
    setHoraNova(soHora(consulta.horario));
  }

  async function salvar() {
    const valorNumero = paraNumero(valor);
    if (valorNumero !== null && (valorNumero < 0 || valorNumero > 100000)) return Alert.alert('Atenção', 'O valor deve ficar entre R$ 0,00 e R$ 100.000,00.');
    if (quando === 'Pago na sessão' && !valorNumero) return Alert.alert('Atenção', 'Para marcar como pago na sessão, informe o valor recebido.');
    if (reagendar && (!dataNova || !horaNova)) {
      return Alert.alert('Atenção', 'Escolha a data e o horário da próxima sessão.');
    }
    if ([descricao, interna, prescricao, medicamentos, orientacoes].some((x) => x.length > LIMITES.mensagem)) {
      return Alert.alert('Atenção', `Cada campo de texto pode ter no máximo ${LIMITES.mensagem} caracteres.`);
    }
    const pagoNaSessao = quando === 'Pago na sessão';
    const pagoApos = quando === 'Pago após a sessão';

    setSalvando(true);
    try {
      await prof.registrarSessao({
        id_agendamento: consulta?.id_agendamento,
        id_paciente: paciente.id_paciente,
        data_sessao: consulta ? soData(consulta.data_consulta) : hoje(),
        hora_sessao: consulta ? consulta.horario : null,
        descricao_realizada: descricao.trim() || null,
        observacoes_internas: interna.trim() || null,
        prescricao_texto: prescricao.trim() || null,
        medicamentos: medicamentos.trim() || null,
        orientacoes_paciente: orientacoes.trim() || null,
        proxima_sessao_data: reagendar ? dataNova : null,
        proxima_sessao_hora: reagendar ? horaNova : null,
        valor_sessao: valorNumero ?? undefined,
        forma_pagamento: forma,
        status_pagamento: pagoNaSessao ? 'Pago' : 'Pendente',
        pago_na_sessao: pagoNaSessao,
        pago_apos_sessao: pagoApos,
      });

      let aviso = 'Sessão registrada com sucesso!';
      if (reagendar) {
        try {
          await prof.reagendar({
            id_paciente: paciente.id_paciente,
            data_consulta: dataNova,
            horario: horaNova,
            observacoes: `Reagendado após sessão de ${dataBR(consulta?.data_consulta || hoje())}`,
            id_agendamento_original: consulta?.id_agendamento,
          });
          aviso = 'Sessão registrada e próxima consulta agendada!';
        } catch (e) {
          aviso = `Sessão registrada, mas não foi possível reagendar: ${e.message}`;
        }
      }
      Alert.alert('Pronto', aviso);
      navigation.popToTop();
    } catch (e) {
      Alert.alert('Não foi possível registrar', e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Tela voltar titulo="Registrar sessão" subtitulo={`${paciente.nome}${consulta ? ` · ${dataBR(consulta.data_consulta)}` : ''}`}>
      <Campo rotulo="O que foi realizado" value={descricao} onChangeText={setDescricao} multiline maxLength={LIMITES.mensagem} placeholder="Condutas, evolução, dor, resposta ao tratamento…" />
      <Campo rotulo="Observações internas (só a profissional vê)" value={interna} onChangeText={setInterna} multiline />

      <Cartao>
        <Text style={texto.subtitulo}>Para o paciente</Text>
        <Campo rotulo="Prescrição (um exercício por linha)" value={prescricao} onChangeText={setPrescricao} multiline placeholder={'Ponte glútea 3x12\nPrancha ventral 3x20s'} />
        <Campo rotulo="Medicamentos / suplementos" value={medicamentos} onChangeText={setMedicamentos} />
        <Campo rotulo="Orientações" value={orientacoes} onChangeText={setOrientacoes} multiline />
      </Cartao>

      <Cartao>
        <Text style={texto.subtitulo}>Próxima sessão</Text>
        <Opcoes opcoes={['Não agendar', 'Agendar']} valor={reagendar ? 'Agendar' : 'Não agendar'} aoMudar={(v) => setReagendar(v === 'Agendar')} />
        {reagendar ? (
          <>
            <Botao rotulo="Mesmo horário, na próxima semana" variante="secundario" onPress={proximaSemana} />
            <EscolherHorario data={dataNova} hora={horaNova} aoMudar={(d, h) => { setDataNova(d); setHoraNova(h); }} />
            {dataNova && horaNova ? <Text style={texto.legenda}>Escolhido: {dataBR(dataNova)} às {horaNova}</Text> : null}
          </>
        ) : null}
      </Cartao>

      <Cartao>
        <Text style={texto.subtitulo}>Cobrança</Text>
        <Campo rotulo="Valor da sessão (R$) — deixe em branco se for combinar depois" value={valor} onChangeText={(t) => setValor(t.replace(/[^\d,.]/g, '').slice(0, 10))} keyboardType="decimal-pad" placeholder="150,00" />
        <Text style={texto.legenda}>Forma de pagamento</Text>
        <Opcoes opcoes={FORMAS} valor={forma} aoMudar={setForma} colunas={2} />
        <Text style={texto.legenda}>Situação do pagamento</Text>
        <Opcoes opcoes={QUANDO} valor={quando} aoMudar={setQuando} colunas={1} />
      </Cartao>

      <Botao rotulo="Salvar sessão" onPress={salvar} carregando={salvando} />
    </Tela>
  );
}
