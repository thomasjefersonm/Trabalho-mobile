import { useState } from 'react';
import { Alert, Text, View } from 'react-native';

import { Botao, Campo, LinhaDocumento, Cartao, Carregando, ErroCarregar, Selo, Tela } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, texto } from '../../theme';
import { dataBR, mascaraCpf, mascaraTelefone, soHora } from '../../utils/formatar';

async function buscarFicha(id) {
  const [paciente, historico, sessoes, documentos] = await Promise.all([
    prof.buscarPaciente(id),
    prof.historicoDoPaciente(id).catch(() => []),
    prof.sessoesDoPaciente(id).catch(() => []),
    prof.documentosDoPaciente(id).catch(() => []),
  ]);
  return { paciente, historico, sessoes, documentos };
}

export default function FichaPaciente({ navigation, route }) {
  const { id } = route.params;
  const { dados, carregando, erro, tentarDeNovo } = useCarregar(() => buscarFicha(id), null);
  const p = dados?.paciente;
  const [cpf, setCpf] = useState(null);
  const [pedindo, setPedindo] = useState(false);
  const [senha, setSenha] = useState('');
  const [verificando, setVerificando] = useState(false);

  async function mostrarCpf() {
    if (!senha) return Alert.alert('Atenção', 'Digite sua senha para ver o CPF completo.');
    setVerificando(true);
    try {
      const r = await prof.revelarCpfPaciente(id, senha);
      setCpf(r.cpf);
      setPedindo(false);
      setSenha('');
      setTimeout(() => setCpf(null), 30000); // volta a ocultar em 30 s
    } catch (e) {
      Alert.alert('Senha incorreta', e.message);
    } finally {
      setVerificando(false);
    }
  }

  function excluir() {
    Alert.alert('Excluir paciente', `Excluir ${p.nome} apaga também consultas, histórico e documentos. Essa ação não pode ser desfeita.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await prof.excluirPaciente(id);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Erro', e.message);
          }
        },
      },
    ]);
  }

  return (
    <Tela voltar titulo={p?.nome || 'Paciente'} subtitulo={p ? `CPF ${cpf ? mascaraCpf(cpf) : p.cpf_mascarado || '—'}` : undefined}>
      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}

      {p ? (
        <>
          <Cartao>
            <Text style={[texto.legenda, { fontWeight: '600' }]}>Contato</Text>
            <Text style={texto.corpo}>{p.email}</Text>
            <Text style={texto.corpo}>{mascaraTelefone(p.telefone || '') || 'Sem telefone'}</Text>
            <Text style={texto.legenda}>
              Nascimento: {dataBR(p.nascimento) || '—'} · {[p.cidade, p.estado].filter(Boolean).join('/')}
            </Text>
          </Cartao>

          {!cpf && !pedindo ? <Botao rotulo="Ver CPF completo" variante="texto" onPress={() => setPedindo(true)} /> : null}
          {pedindo ? (
            <Cartao>
              <Campo rotulo="Confirme sua senha" value={senha} onChangeText={setSenha} secureTextEntry maxLength={72} />
              <Botao rotulo="Mostrar CPF" onPress={mostrarCpf} carregando={verificando} />
              <Botao rotulo="Cancelar" variante="texto" onPress={() => { setPedindo(false); setSenha(''); }} />
            </Cartao>
          ) : null}

          <Botao rotulo="Registrar nova sessão" onPress={() => navigation.navigate('RegistrarSessao', { paciente: { id_paciente: p.id_paciente, nome: p.nome } })} />
          <Botao rotulo="Atender com o Copiloto (IA)" variante="secundario" onPress={() => navigation.navigate('Copiloto', { paciente: { id_paciente: p.id_paciente, nome: p.nome } })} />
          <Botao rotulo="Orientação de conduta (IA)" variante="secundario" onPress={() => navigation.navigate('PlanoPaciente', { paciente: { id_paciente: p.id_paciente, nome: p.nome } })} />
          <Botao rotulo="Agendar consulta" variante="secundario" onPress={() => navigation.navigate('NovaConsulta', { paciente: { id_paciente: p.id_paciente, nome: p.nome } })} />

          <Text style={texto.subtitulo}>Últimas sessões</Text>
          {dados.sessoes.length === 0 ? <Text style={texto.corpo}>Nenhuma sessão registrada.</Text> : null}
          {dados.sessoes.slice(0, 5).map((s) => (
            <Cartao key={s.id_sessao}>
              <Text style={texto.subtitulo}>
                Sessão {s.numero_sessao} · {dataBR(s.data_sessao)} {s.hora_sessao ? soHora(s.hora_sessao) : ''}
              </Text>
              {s.descricao_realizada ? <Text style={texto.corpo}>{s.descricao_realizada}</Text> : null}
              {s.prescricao_texto ? <Text style={texto.legenda}>Prescrição: {s.prescricao_texto}</Text> : null}
              <View style={{ flexDirection: 'row' }}>
                {s.status_pagamento === 'Pago' ? (
                  <Selo texto="Pago" fundo={cores.marca.suave} cor={cores.marca.escura} />
                ) : (
                  <Selo texto="Pagamento pendente" fundo={cores.alerta.fundo} cor={cores.alerta.texto} />
                )}
              </View>
            </Cartao>
          ))}

          <Text style={texto.subtitulo}>Histórico clínico</Text>
          {dados.historico.length === 0 ? <Text style={texto.corpo}>Sem registros ainda.</Text> : null}
          {dados.historico.slice(0, 5).map((h) => (
            <Cartao key={h.id_historico}>
              <Text style={texto.legenda}>{dataBR(h.data_consulta || h.data_registro)}</Text>
              {h.diagnostico ? <Text style={[texto.corpo, { color: cores.marca.escura, fontWeight: '600' }]}>{h.diagnostico}</Text> : null}
              <Text style={texto.corpo}>{h.descricao}</Text>
            </Cartao>
          ))}

          <Text style={texto.subtitulo}>Documentos enviados</Text>
          {dados.documentos.length === 0 ? <Text style={texto.corpo}>Nenhum documento.</Text> : null}
          {dados.documentos.map((d) => (
            <LinhaDocumento key={d.id_documento} doc={d} />
          ))}

          <Botao rotulo="Editar dados" variante="secundario" onPress={() => navigation.navigate('PacienteForm', { id: p.id_paciente })} />
          <Botao rotulo="Excluir paciente" variante="perigo" onPress={excluir} />
        </>
      ) : null}
    </Tela>
  );
}
