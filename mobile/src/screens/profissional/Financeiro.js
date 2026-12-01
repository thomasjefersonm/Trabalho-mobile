import { useState } from 'react';
import { Alert, Share, StyleSheet, Text, View } from 'react-native';

import { Botao, Campo, Cartao, Carregando, ErroCarregar, FiltroMes, Opcoes, Selo, Tela, Vazio, valorDoMes } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, raio, texto } from '../../theme';
import { dataBR, FORMAS_PAGAMENTO, paraNumero, reais, soHora } from '../../utils/formatar';

const VALOR_MAX = 100000;
const somar = (lista) => lista.reduce((t, f) => t + Number(f.valor || 0), 0);

function validarValor(textoValor, obrigatorio) {
  const n = paraNumero(textoValor);
  if (n === null) return obrigatorio ? { erro: 'Informe o valor.' } : { valor: undefined };
  if (n < 0 || n > VALOR_MAX) return { erro: `O valor deve ficar entre R$ 0,00 e ${reais(VALOR_MAX)}.` };
  return { valor: Math.round(n * 100) / 100 };
}

/** Uma cobrança por consulta: valor (ou "A combinar"), confirmação de recebimento e desfazer. */
function CartaoCobranca({ f, aoMudar }) {
  const [modo, setModo] = useState(null); // 'valor' | 'receber'
  const [valorTxt, setValorTxt] = useState(f.valor != null ? String(f.valor).replace('.', ',') : '');
  const [forma, setForma] = useState(f.forma_pagamento || 'PIX');
  const [ocupado, setOcupado] = useState(false);

  async function executar(acao) {
    setOcupado(true);
    try {
      await acao();
      setModo(null);
      aoMudar();
    } catch (e) {
      Alert.alert('Não foi possível concluir', e.message);
    } finally {
      setOcupado(false);
    }
  }

  function salvarValor() {
    const v = validarValor(valorTxt, true);
    if (v.erro) return Alert.alert('Valor', v.erro);
    executar(() => prof.definirValorFaturamento(f.id_faturamento, v.valor));
  }

  function confirmarRecebimento() {
    const v = validarValor(valorTxt, false);
    if (v.erro) return Alert.alert('Valor', v.erro);
    executar(() => prof.confirmarRecebimento(f.id_faturamento, forma, v.valor));
  }

  function reabrir() {
    Alert.alert('Desfazer recebimento', 'Marcar esta cobrança novamente como pendente?', [
      { text: 'Não' },
      { text: 'Desfazer', onPress: () => executar(() => prof.reabrirFaturamento(f.id_faturamento)) },
    ]);
  }

  const pago = f.status === 'Pago';
  const cancelado = f.status === 'Cancelado';

  return (
    <Cartao style={{ gap: 8 }}>
      <View style={styles.linha}>
        <View style={{ flex: 1 }}>
          <Text style={texto.subtitulo}>{f.nome_paciente || '—'}</Text>
          <Text style={texto.legenda}>
            {dataBR(f.data_consulta)} · {soHora(f.horario)}
            {pago && f.forma_pagamento ? ` · ${f.forma_pagamento}` : ''}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Text style={{ fontWeight: '700', color: cores.marca.primaria }}>{f.valor != null ? reais(f.valor) : 'A combinar'}</Text>
          {pago ? <Selo texto="Pago" fundo={cores.marca.suave} cor={cores.marca.escura} /> : cancelado ? <Selo texto="Cancelado" fundo={cores.erro.fundo} cor={cores.erro.texto} /> : <Selo texto="Pendente" fundo={cores.alerta.fundo} cor={cores.alerta.texto} />}
        </View>
      </View>

      {modo === 'valor' ? (
        <>
          <Campo rotulo="Valor da consulta (R$)" value={valorTxt} onChangeText={(t) => setValorTxt(t.replace(/[^\d,.]/g, '').slice(0, 10))} keyboardType="decimal-pad" placeholder="0,00" />
          <Botao rotulo="Salvar valor" onPress={salvarValor} carregando={ocupado} />
          <Botao rotulo="Cancelar" variante="texto" onPress={() => setModo(null)} />
        </>
      ) : null}

      {modo === 'receber' ? (
        <>
          <Text style={texto.legenda}>Recebeu como?</Text>
          <Opcoes opcoes={FORMAS_PAGAMENTO} valor={forma} aoMudar={setForma} colunas={2} />
          {f.valor == null ? <Campo rotulo="Valor recebido (R$)" value={valorTxt} onChangeText={(t) => setValorTxt(t.replace(/[^\d,.]/g, '').slice(0, 10))} keyboardType="decimal-pad" placeholder="0,00" /> : null}
          <Botao rotulo="Confirmar recebimento" onPress={confirmarRecebimento} carregando={ocupado} />
          <Botao rotulo="Cancelar" variante="texto" onPress={() => setModo(null)} />
        </>
      ) : null}

      {!modo && f.status === 'Pendente' ? (
        <View style={styles.linha}>
          <View style={{ flex: 1 }}><Botao rotulo={f.valor != null ? 'Alterar valor' : 'Definir valor'} variante="secundario" onPress={() => setModo('valor')} /></View>
          <View style={{ flex: 1 }}><Botao rotulo="Recebi" onPress={() => setModo('receber')} /></View>
        </View>
      ) : null}
      {!modo && pago ? <Botao rotulo="Desfazer recebimento" variante="texto" onPress={reabrir} carregando={ocupado} /> : null}
    </Cartao>
  );
}

export default function FinanceiroProfissional({ navigation }) {
  const [mes, setMes] = useState('Todos');
  const valorMes = valorDoMes(mes);
  const { dados, carregando, erro, atualizando, recarregar, tentarDeNovo } = useCarregar(() => prof.listarFaturamentos(valorMes), [], [valorMes]);

  const pagas = dados.filter((f) => f.status === 'Pago');
  const pendentes = dados.filter((f) => f.status === 'Pendente');
  const semValor = pendentes.filter((f) => f.valor == null).length;

  async function exportar() {
    const linhas = dados.map((f) => `${dataBR(f.data_consulta)} | ${f.nome_paciente} | ${f.forma_pagamento || '-'} | ${f.valor != null ? reais(f.valor) : 'A combinar'} | ${f.status}`);
    const cab = `Financeiro ${mes}\nRecebido: ${reais(somar(pagas))} · A receber: ${reais(somar(pendentes))}\n\n`;
    try {
      await Share.share({ message: cab + linhas.join('\n') });
    } catch (e) {
      Alert.alert('Compartilhar', e.message);
    }
  }

  return (
    <Tela titulo="Financeiro" subtitulo="Uma cobrança para cada consulta agendada" aoAtualizar={recarregar} atualizando={atualizando}>
      <FiltroMes valor={mes} aoMudar={setMes} />

      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}

      {!carregando && !erro ? (
        <>
          <View style={styles.resumo}>
            <Text style={styles.rotulo}>Recebido</Text>
            <Text style={styles.valor}>{reais(somar(pagas))}</Text>
            <Text style={styles.rotulo}>
              A receber {reais(somar(pendentes))}
              {semValor ? ` · ${semValor} sem valor definido` : ''}
            </Text>
          </View>

          <Botao rotulo="Relatórios" variante="secundario" onPress={() => navigation.navigate('Relatorios')} />
          {dados.length > 0 ? <Botao rotulo="Compartilhar resumo" variante="texto" onPress={exportar} /> : null}

          <Text style={texto.subtitulo}>Cobranças</Text>
          {dados.length === 0 ? <Vazio mensagem="Nenhuma cobrança neste período." icone="card-outline" /> : null}
          {dados.map((f) => (
            <CartaoCobranca key={`${f.id_faturamento}-${f.status}-${f.valor}`} f={f} aoMudar={tentarDeNovo} />
          ))}
        </>
      ) : null}
    </Tela>
  );
}

const styles = StyleSheet.create({
  resumo: { backgroundColor: cores.marca.primaria, borderRadius: raio.xl, padding: 20, gap: 6 },
  rotulo: { fontSize: 12, color: cores.marca.suave },
  valor: { fontSize: 28, fontWeight: '700', color: cores.texto.inverso },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
