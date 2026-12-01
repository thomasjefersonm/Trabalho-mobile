import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Botao, Campo, Cartao, Carregando, ErroCarregar, Opcoes, Tela, Vazio } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, espaco, raio, texto } from '../../theme';
import { brParaIso, dataBR, hoje, mascaraData, mascaraHora, soData, soHora } from '../../utils/formatar';
import { validarDataBR, validarHora } from '../../utils/validar';

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const SERVICOS = ['Fisioterapia', 'Pilates', 'Ambos'];

function avisarConflitos(titulo, resposta) {
  const conflitos = resposta?.conflitos || [];
  if (!conflitos.length) return;
  const linhas = conflitos.slice(0, 6).map((c) => `• ${dataBR(c.data)} às ${c.horario} — ${c.paciente}`).join('\n');
  Alert.alert(titulo, `Estas consultas já marcadas continuam na agenda (remarque ou cancele em Agenda):\n\n${linhas}${conflitos.length > 6 ? `\n… e mais ${conflitos.length - 6}` : ''}`);
}

// ───────────────────────── Bloqueios ─────────────────────────

function Bloqueios({ dataInicial }) {
  const lista = useCarregar(() => prof.listarBloqueios(), []);
  const [inicio, setInicio] = useState(dataInicial ? dataBR(dataInicial) : '');
  const [fim, setFim] = useState('');
  const [modo, setModo] = useState('Dia inteiro');
  const [hora, setHora] = useState('');
  const [motivo, setMotivo] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function bloquear() {
    const erroInicio = validarDataBR(inicio, 'futura');
    if (erroInicio) return Alert.alert('Data inicial', erroInicio);
    if (fim) {
      const erroFim = validarDataBR(fim, 'futura');
      if (erroFim) return Alert.alert('Data final', erroFim);
      if (brParaIso(fim) < brParaIso(inicio)) return Alert.alert('Data final', 'A data final deve ser igual ou depois da inicial.');
    }
    if (modo === 'Um horário') {
      const erroHora = validarHora(hora);
      if (erroHora) return Alert.alert('Horário', erroHora);
    }
    setSalvando(true);
    try {
      const r = await prof.bloquear({
        data: brParaIso(inicio),
        data_fim: fim ? brParaIso(fim) : undefined,
        horario: modo === 'Um horário' ? hora : undefined,
        motivo: motivo.trim() || undefined,
      });
      avisarConflitos('Bloqueado, mas atenção', r);
      setInicio('');
      setFim('');
      setHora('');
      setMotivo('');
      lista.tentarDeNovo();
    } catch (e) {
      Alert.alert('Não foi possível bloquear', e.message);
    } finally {
      setSalvando(false);
    }
  }

  function desbloquear(item, qtdDias) {
    const periodo = qtdDias > 1;
    Alert.alert('Desbloquear', periodo ? `Liberar novamente os ${qtdDias} dias deste período?` : `Liberar novamente ${dataBR(item.data)}${item.horario ? ` às ${item.horario}` : ''}?`, [
      { text: 'Não' },
      {
        text: 'Desbloquear',
        onPress: async () => {
          try {
            if (periodo) await prof.desbloquearPeriodo(item.id_lote);
            else await prof.desbloquear(item.id_bloqueio);
            lista.tentarDeNovo();
          } catch (e) {
            Alert.alert('Erro', e.message);
          }
        },
      },
    ]);
  }

  // Agrupa os dias bloqueados juntos (mesmo lote e mesmo tipo)
  const grupos = [];
  lista.dados.forEach((b) => {
    const g = grupos.find((x) => x.id_lote === b.id_lote && x.horario === b.horario && x.motivo === b.motivo);
    if (g) g.dias.push(soData(b.data));
    else grupos.push({ ...b, dias: [soData(b.data)] });
  });

  return (
    <>
      <Text style={texto.corpo}>
        A agenda funciona por bloqueio: o expediente libera os horários e aqui você bloqueia o que não pode atender (folga, feriado, férias, compromisso).
      </Text>
      <Cartao>
        <Text style={texto.subtitulo}>Novo bloqueio</Text>
        <Campo rotulo="A partir de" value={inicio} onChangeText={(t) => setInicio(mascaraData(t))} keyboardType="number-pad" placeholder="dd/mm/aaaa" maxLength={10} />
        <Campo rotulo="Até (opcional, para bloquear vários dias)" value={fim} onChangeText={(t) => setFim(mascaraData(t))} keyboardType="number-pad" placeholder="dd/mm/aaaa" maxLength={10} />
        <Opcoes opcoes={['Dia inteiro', 'Um horário']} valor={modo} aoMudar={setModo} />
        {modo === 'Um horário' ? <Campo rotulo="Horário a bloquear" value={hora} onChangeText={(t) => setHora(mascaraHora(t))} keyboardType="number-pad" placeholder="hh:mm" maxLength={5} /> : null}
        <Campo rotulo="Motivo (opcional)" value={motivo} onChangeText={setMotivo} maxLength={120} placeholder="Ex.: Feriado, férias, consulta médica" />
        <Botao rotulo="Bloquear" onPress={bloquear} carregando={salvando} />
      </Cartao>

      <Text style={texto.subtitulo}>Bloqueios ativos</Text>
      {lista.carregando ? <Carregando /> : null}
      {lista.erro ? <ErroCarregar mensagem={lista.erro} aoTentar={lista.tentarDeNovo} /> : null}
      {!lista.carregando && !lista.erro && grupos.length === 0 ? <Vazio mensagem="Nenhum bloqueio. Todos os horários do expediente estão liberados." icone="lock-open-outline" /> : null}
      {grupos.map((g) => {
        const ordenados = [...g.dias].sort();
        const periodo = ordenados.length > 1 ? `${dataBR(ordenados[0])} a ${dataBR(ordenados[ordenados.length - 1])}` : dataBR(ordenados[0]);
        return (
          <Cartao key={`${g.id_lote}-${g.id_bloqueio}`} style={styles.linha}>
            <View style={{ flex: 1 }}>
              <Text style={texto.subtitulo}>{periodo}</Text>
              <Text style={texto.legenda}>
                {g.horario ? `Só às ${g.horario}` : 'Dia inteiro'}
                {ordenados.length > 1 ? ` · ${ordenados.length} dias` : ''}
                {g.motivo ? ` · ${g.motivo}` : ''}
              </Text>
            </View>
            <Botao rotulo="Desbloquear" variante="secundario" onPress={() => desbloquear(g, ordenados.length)} />
          </Cartao>
        );
      })}
    </>
  );
}

// ───────────────────────── Expediente ─────────────────────────

const REGRA_VAZIA = { nome: '', dias: [1, 2, 3, 4, 5], inicio: '08:00', fim: '18:00', intIni: '12:00', intFim: '13:00', duracao: '60', vagas: '1', servico: 'Ambos', dataInicio: '', dataFim: '' };

function paraForm(r) {
  return {
    nome: r.nome,
    dias: r.dias_semana,
    inicio: r.hora_inicio,
    fim: r.hora_fim,
    intIni: r.intervalo_inicio || '',
    intFim: r.intervalo_fim || '',
    duracao: String(r.duracao_min),
    vagas: String(r.vagas),
    servico: r.servico || 'Ambos',
    dataInicio: dataBR(r.data_inicio),
    dataFim: r.data_fim ? dataBR(r.data_fim) : '',
  };
}

function FormExpediente({ inicial, idEdicao, aoSalvar, aoCancelar }) {
  const [f, setF] = useState(inicial);
  const [previa, setPrevia] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const mudar = (k, v) => {
    setF((a) => ({ ...a, [k]: v }));
    setPrevia(null);
  };

  function montar() {
    if (f.nome.trim().length < 1 || f.nome.trim().length > 80) throw new Error('Informe um nome de até 80 caracteres.');
    if (!f.dias.length) throw new Error('Escolha pelo menos um dia da semana.');
    for (const [rotulo, v] of [['Início do expediente', f.inicio], ['Fim do expediente', f.fim]]) {
      const e = validarHora(v);
      if (e) throw new Error(`${rotulo}: ${e}`);
    }
    if (f.intIni || f.intFim) {
      for (const [rotulo, v] of [['Início do intervalo', f.intIni], ['Fim do intervalo', f.intFim]]) {
        const e = validarHora(v);
        if (e) throw new Error(`${rotulo}: ${e}`);
      }
    }
    const duracao = Number(f.duracao);
    if (!Number.isInteger(duracao) || duracao < 5 || duracao > 480) throw new Error('A duração da sessão deve ser de 5 a 480 minutos.');
    const vagas = Number(f.vagas);
    if (!Number.isInteger(vagas) || vagas < 1 || vagas > 50) throw new Error('As vagas por horário devem ser de 1 a 50.');
    const eIni = validarDataBR(f.dataInicio, 'qualquer');
    if (eIni) throw new Error(`Data de início: ${eIni}`);
    if (f.dataFim) {
      const eFim = validarDataBR(f.dataFim, 'futura');
      if (eFim) throw new Error(`Data de fim: ${eFim}`);
      if (brParaIso(f.dataFim) < brParaIso(f.dataInicio)) throw new Error('A data de fim deve ser igual ou depois da data de início.');
    }
    return {
      nome: f.nome.trim(),
      dias_semana: f.dias,
      hora_inicio: f.inicio,
      hora_fim: f.fim,
      intervalo_inicio: f.intIni || null,
      intervalo_fim: f.intFim || null,
      duracao_min: duracao,
      vagas,
      servico: f.servico,
      data_inicio: brParaIso(f.dataInicio),
      data_fim: f.dataFim ? brParaIso(f.dataFim) : null,
      ativa: true,
    };
  }

  async function ver() {
    try {
      const corpo = montar();
      setOcupado(true);
      setPrevia(await prof.previaPredefinicao({ ...corpo, id_predefinicao: idEdicao || undefined }));
    } catch (e) {
      Alert.alert('Confira os dados', e.message);
    } finally {
      setOcupado(false);
    }
  }

  async function salvar() {
    try {
      const corpo = montar();
      setOcupado(true);
      const r = idEdicao ? await prof.atualizarPredefinicao(idEdicao, corpo) : await prof.criarPredefinicao(corpo);
      avisarConflitos('Salvo, mas atenção', r);
      aoSalvar();
    } catch (e) {
      Alert.alert('Não foi possível salvar', e.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <Cartao>
      <Text style={texto.subtitulo}>{idEdicao ? 'Editar expediente' : 'Novo expediente'}</Text>
      <Campo rotulo="Nome" value={f.nome} onChangeText={(t) => mudar('nome', t)} maxLength={80} placeholder="Ex.: Atendimento da semana" />
      <Text style={texto.legenda}>Dias da semana</Text>
      <View style={styles.dias}>
        {DIAS.map((nome, i) => {
          const ativo = f.dias.includes(i);
          return (
            <Pressable key={nome} onPress={() => mudar('dias', ativo ? f.dias.filter((d) => d !== i) : [...f.dias, i].sort())} style={[styles.dia, ativo && styles.diaAtivo]} accessibilityRole="button" accessibilityState={{ selected: ativo }}>
              <Text style={[styles.diaTexto, ativo && { color: '#fff' }]}>{nome}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.dupla}>
        <View style={{ flex: 1 }}><Campo rotulo="Início" value={f.inicio} onChangeText={(t) => mudar('inicio', mascaraHora(t))} keyboardType="number-pad" placeholder="08:00" maxLength={5} /></View>
        <View style={{ flex: 1 }}><Campo rotulo="Fim" value={f.fim} onChangeText={(t) => mudar('fim', mascaraHora(t))} keyboardType="number-pad" placeholder="18:00" maxLength={5} /></View>
      </View>
      <View style={styles.dupla}>
        <View style={{ flex: 1 }}><Campo rotulo="Intervalo de (opc.)" value={f.intIni} onChangeText={(t) => mudar('intIni', mascaraHora(t))} keyboardType="number-pad" placeholder="12:00" maxLength={5} /></View>
        <View style={{ flex: 1 }}><Campo rotulo="até" value={f.intFim} onChangeText={(t) => mudar('intFim', mascaraHora(t))} keyboardType="number-pad" placeholder="13:00" maxLength={5} /></View>
      </View>
      <View style={styles.dupla}>
        <View style={{ flex: 1 }}><Campo rotulo="Duração (min)" value={f.duracao} onChangeText={(t) => mudar('duracao', t.replace(/\D/g, '').slice(0, 3))} keyboardType="number-pad" maxLength={3} /></View>
        <View style={{ flex: 1 }}><Campo rotulo="Vagas por horário" value={f.vagas} onChangeText={(t) => mudar('vagas', t.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" maxLength={2} /></View>
      </View>
      <Text style={texto.legenda}>Atendimento</Text>
      <Opcoes opcoes={SERVICOS} valor={f.servico} aoMudar={(v) => mudar('servico', v)} />
      <View style={styles.dupla}>
        <View style={{ flex: 1 }}><Campo rotulo="Vale a partir de" value={f.dataInicio} onChangeText={(t) => mudar('dataInicio', mascaraData(t))} keyboardType="number-pad" placeholder="dd/mm/aaaa" maxLength={10} /></View>
        <View style={{ flex: 1 }}><Campo rotulo="Até (opcional)" value={f.dataFim} onChangeText={(t) => mudar('dataFim', mascaraData(t))} keyboardType="number-pad" placeholder="sem fim" maxLength={10} /></View>
      </View>

      {previa ? (
        <View style={styles.previa}>
          <Text style={texto.corpo}>
            {previa.por_dia} horário(s) por dia · {previa.total} horário(s) no período{previa.indeterminado ? ' (renova sozinho, 4 semanas à frente)' : ''}.
          </Text>
        </View>
      ) : null}
      <Botao rotulo="Ver prévia" variante="secundario" onPress={ver} carregando={ocupado} />
      <Botao rotulo={idEdicao ? 'Salvar alterações' : 'Criar expediente'} onPress={salvar} carregando={ocupado} />
      <Botao rotulo="Cancelar" variante="texto" onPress={aoCancelar} />
    </Cartao>
  );
}

function Expediente() {
  const lista = useCarregar(() => prof.listarPredefinicoes(), []);
  const [form, setForm] = useState(null); // { inicial, id }

  async function acao(fn, titulo) {
    try {
      const r = await fn();
      avisarConflitos(titulo, r);
      lista.tentarDeNovo();
    } catch (e) {
      Alert.alert('Erro', e.message);
    }
  }

  function excluir(r) {
    Alert.alert('Excluir expediente', `Excluir "${r.nome}"? Os horários livres dele somem; consultas já marcadas continuam.`, [
      { text: 'Não' },
      { text: 'Excluir', style: 'destructive', onPress: () => acao(() => prof.excluirPredefinicao(r.id_predefinicao), 'Excluído, mas atenção') },
    ]);
  }

  if (form) {
    return (
      <FormExpediente
        inicial={form.inicial}
        idEdicao={form.id}
        aoSalvar={() => { setForm(null); lista.tentarDeNovo(); }}
        aoCancelar={() => setForm(null)}
      />
    );
  }

  return (
    <>
      <Text style={texto.corpo}>O expediente define os dias e horários em que você atende. A partir dele o app gera os horários que o paciente enxerga em "Agendar".</Text>
      <Botao rotulo="+ Novo expediente" onPress={() => setForm({ inicial: { ...REGRA_VAZIA, dataInicio: dataBR(hoje()) }, id: null })} />
      {lista.carregando ? <Carregando /> : null}
      {lista.erro ? <ErroCarregar mensagem={lista.erro} aoTentar={lista.tentarDeNovo} /> : null}
      {!lista.carregando && !lista.erro && lista.dados.length === 0 ? <Vazio mensagem="Nenhum expediente ainda. Crie o primeiro para os pacientes poderem agendar." icone="time-outline" /> : null}
      {lista.dados.map((r) => (
        <Cartao key={r.id_predefinicao}>
          <View style={styles.linha}>
            <View style={{ flex: 1 }}>
              <Text style={texto.subtitulo}>{r.nome}{r.ativa ? '' : ' (desativado)'}</Text>
              <Text style={texto.legenda}>{r.dias_semana.map((d) => DIAS[d]).join(', ')} · {soHora(r.hora_inicio)}–{soHora(r.hora_fim)}</Text>
              <Text style={texto.legenda}>
                {r.duracao_min} min · {r.vagas} vaga(s) · {r.servico || 'Ambos'}
                {r.intervalo_inicio ? ` · intervalo ${r.intervalo_inicio}–${r.intervalo_fim}` : ''}
              </Text>
              <Text style={texto.legenda}>
                Desde {dataBR(r.data_inicio)}{r.data_fim ? ` até ${dataBR(r.data_fim)}` : ' (sem data de fim)'} · {r.horarios_futuros} horário(s) à frente
              </Text>
            </View>
          </View>
          <View style={styles.linha}>
            <View style={{ flex: 1 }}><Botao rotulo="Editar" variante="secundario" onPress={() => setForm({ inicial: paraForm(r), id: r.id_predefinicao })} /></View>
            <View style={{ flex: 1 }}><Botao rotulo={r.ativa ? 'Desativar' : 'Ativar'} variante="secundario" onPress={() => acao(() => prof.ativarPredefinicao(r.id_predefinicao, !r.ativa), 'Atualizado, mas atenção')} /></View>
          </View>
          <Botao rotulo="Excluir" variante="perigo" onPress={() => excluir(r)} />
        </Cartao>
      ))}
    </>
  );
}

export default function GerenciarAgenda({ route }) {
  const [aba, setAba] = useState(route.params?.aba || 'Bloqueios');
  return (
    <Tela voltar titulo="Gerenciar agenda" subtitulo="Defina o expediente e bloqueie os horários que não pode atender.">
      <Opcoes opcoes={['Bloqueios', 'Expediente']} valor={aba} aoMudar={setAba} />
      {aba === 'Bloqueios' ? <Bloqueios dataInicial={route.params?.data} /> : <Expediente />}
    </Tela>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dias: { flexDirection: 'row', gap: 6 },
  dia: { flex: 1, paddingVertical: 10, borderRadius: raio.sm, borderWidth: 1, borderColor: cores.borda, alignItems: 'center', backgroundColor: cores.fundo.card },
  diaAtivo: { backgroundColor: cores.marca.primaria, borderColor: cores.marca.primaria },
  diaTexto: { fontSize: 12, fontWeight: '600', color: cores.texto.secundario },
  dupla: { flexDirection: 'row', gap: espaco.md },
  previa: { backgroundColor: cores.marca.fundoSuave, borderRadius: raio.sm, padding: 12 },
});
