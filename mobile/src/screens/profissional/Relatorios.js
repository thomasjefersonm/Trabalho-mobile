import { useState } from 'react';
import { Alert, Share, Text } from 'react-native';

import { Botao, Campo, Cartao, Carregando, Opcoes, Tela } from '../../components';
import * as prof from '../../services/profissional';
import { texto } from '../../theme';
import { brParaIso, dataBR, hoje, mascaraData, reais, soData, soHora } from '../../utils/formatar';
import { validarDataBR } from '../../utils/validar';

const TIPOS = ['Pacientes', 'Agendamentos', 'Financeiro'];

function primeiroDiaDoMes() {
  return `${hoje().slice(0, 8)}01`;
}

/** Relatórios do sistema web, com opção de compartilhar o resultado como texto. */
export default function Relatorios() {
  const [tipo, setTipo] = useState('Pacientes');
  const [inicio, setInicio] = useState(dataBR(primeiroDiaDoMes()));
  const [fim, setFim] = useState(dataBR(hoje()));
  const [linhas, setLinhas] = useState(null);
  const [resumo, setResumo] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function gerar() {
    if (tipo !== 'Pacientes') {
      const problema = validarDataBR(inicio, 'qualquer') || validarDataBR(fim, 'qualquer');
      if (problema) return Alert.alert('Período', problema);
      if (brParaIso(fim) < brParaIso(inicio)) return Alert.alert('Período', 'A data final deve ser igual ou depois da inicial.');
    }
    setCarregando(true);
    setLinhas(null);
    try {
      const i = brParaIso(inicio);
      const f = brParaIso(fim);
      if (tipo === 'Pacientes') {
        const r = await prof.relatorioPacientes();
        setLinhas(r.map((p) => `${p.nome} — ${p.total_consultas} consulta(s) — última: ${dataBR(p.ultima_consulta)}`));
        setResumo(`${r.length} pacientes atendidos`);
      } else if (tipo === 'Agendamentos') {
        const r = await prof.relatorioAgendamentos(i, f);
        setLinhas(r.map((a) => `${dataBR(a.data_consulta)} ${soHora(a.horario)} — ${a.nome_paciente} — ${a.status}`));
        setResumo(`${r.length} agendamentos no período`);
      } else {
        // Financeiro por cobranças (uma por consulta), no período da data da consulta
        const todas = await prof.listarFaturamentos();
        const r = todas.filter((x) => soData(x.data_consulta) >= i && soData(x.data_consulta) <= f);
        const soma = (st) => r.filter((x) => x.status === st).reduce((s, x) => s + Number(x.valor || 0), 0);
        setLinhas(r.map((x) => `${dataBR(x.data_consulta)} — ${x.nome_paciente} — ${x.valor != null ? reais(x.valor) : 'A combinar'} — ${x.status}`));
        setResumo(`Recebido: ${reais(soma('Pago'))} · A receber: ${reais(soma('Pendente'))}`);
      }
    } catch (e) {
      Alert.alert('Erro ao gerar relatório', e.message);
    } finally {
      setCarregando(false);
    }
  }

  function compartilhar() {
    Share.share({ title: `Relatório de ${tipo}`, message: `Relatório de ${tipo} — Luana Damazio\n${resumo}\n\n${linhas.join('\n')}` });
  }

  return (
    <Tela voltar titulo="Relatórios" subtitulo="Consulte e compartilhe os dados da clínica.">
      <Opcoes opcoes={TIPOS} valor={tipo} aoMudar={(t) => { setTipo(t); setLinhas(null); }} />
      {tipo !== 'Pacientes' ? (
        <>
          <Campo rotulo="De" value={inicio} onChangeText={(t) => setInicio(mascaraData(t))} keyboardType="number-pad" placeholder="dd/mm/aaaa" maxLength={10} />
          <Campo rotulo="Até" value={fim} onChangeText={(t) => setFim(mascaraData(t))} keyboardType="number-pad" placeholder="dd/mm/aaaa" maxLength={10} />
        </>
      ) : null}
      <Botao rotulo="Gerar relatório" onPress={gerar} carregando={carregando} />

      {carregando ? <Carregando /> : null}
      {linhas ? (
        <Cartao>
          <Text style={texto.subtitulo}>{resumo}</Text>
          {linhas.length === 0 ? <Text style={texto.corpo}>Nenhum registro.</Text> : null}
          {linhas.map((l, i) => (
            <Text key={i} style={texto.corpo}>{l}</Text>
          ))}
        </Cartao>
      ) : null}
      {linhas && linhas.length > 0 ? <Botao rotulo="Compartilhar" variante="secundario" onPress={compartilhar} /> : null}
    </Tela>
  );
}
