import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Cartao, Carregando, ErroCarregar, FiltroMes, Selo, Tela, Vazio, valorDoMes } from '../../components';
import { useCarregar } from '../../hooks';
import * as paciente from '../../services/paciente';
import { cores, raio, texto } from '../../theme';
import { dataBR, reais, soData, soHora } from '../../utils/formatar';

const somar = (lista) => lista.reduce((t, f) => t + Number(f.valor || 0), 0);

/** Cobranças das consultas (somente leitura): o pagamento é combinado e feito pessoalmente com a profissional. */
export default function FinanceiroPaciente() {
  const [mes, setMes] = useState('Todos');
  const { dados, carregando, erro, atualizando, recarregar, tentarDeNovo } = useCarregar(() => paciente.faturamentos(), []);

  const filtro = valorDoMes(mes);
  const lista = dados.filter((f) => !filtro || soData(f.data_consulta).slice(0, 7) === filtro);
  const pagas = lista.filter((f) => f.status === 'Pago');
  const pendentes = lista.filter((f) => f.status === 'Pendente');

  return (
    <Tela titulo="Financeiro" subtitulo="Acompanhe as cobranças das suas consultas." aoAtualizar={recarregar} atualizando={atualizando}>
      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}

      <View style={styles.resumo}>
        <Text style={styles.resumoRotulo}>Total já pago</Text>
        <Text style={styles.resumoValor}>{reais(somar(pagas))}</Text>
        <Text style={styles.resumoRotulo}>A pagar: {reais(somar(pendentes))}</Text>
      </View>
      <Text style={texto.legenda}>O pagamento é combinado e feito pessoalmente com a profissional; o aplicativo apenas registra.</Text>

      <FiltroMes valor={mes} aoMudar={setMes} />
      {!carregando && !erro && lista.length === 0 ? <Vazio mensagem="Nenhuma cobrança neste período." icone="card-outline" /> : null}
      {lista.map((f) => (
        <Cartao key={f.id_faturamento} style={styles.linha}>
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo}>Consulta · {dataBR(f.data_consulta)}</Text>
            <Text style={texto.legenda}>
              {soHora(f.horario)}
              {f.status === 'Pago' && f.forma_pagamento ? ` · ${f.forma_pagamento}` : ''}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <Text style={styles.valor}>{f.valor != null ? reais(f.valor) : 'A combinar'}</Text>
            {f.status === 'Pago' ? (
              <Selo texto="Pago" fundo={cores.marca.suave} cor={cores.marca.escura} />
            ) : f.status === 'Cancelado' ? (
              <Selo texto="Cancelado" fundo={cores.erro.fundo} cor={cores.erro.texto} />
            ) : (
              <Selo texto="Pendente" fundo={cores.alerta.fundo} cor={cores.alerta.texto} />
            )}
          </View>
        </Cartao>
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  resumo: { backgroundColor: cores.marca.primaria, borderRadius: raio.xl, padding: 20, gap: 4 },
  resumoRotulo: { fontSize: 12, color: cores.marca.suave },
  resumoValor: { fontSize: 26, fontWeight: '700', color: cores.texto.inverso },
  linha: { flexDirection: 'row', alignItems: 'center' },
  valor: { fontSize: 13, fontWeight: '700', color: cores.texto.principal },
});
