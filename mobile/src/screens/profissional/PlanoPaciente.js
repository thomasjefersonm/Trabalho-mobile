import { useState } from 'react';
import { Alert, Text } from 'react-native';

import { Botao, Campo, Cartao, Carregando, ErroCarregar, Tela } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, texto } from '../../theme';

/** Orientação de conduta do paciente: anotações da profissional + laudos enviados + histórico, analisados pelo Copiloto. */
export default function PlanoPaciente({ route }) {
  const { paciente } = route.params;
  const [anotacoes, setAnotacoes] = useState('');
  const [gerando, setGerando] = useState(false);

  const { dados, carregando, erro, tentarDeNovo, definirDados } = useCarregar(async () => {
    const r = await prof.copilotoPlano(paciente.id_paciente);
    setAnotacoes(r?.plano?.anotacoes_profissional || '');
    return r;
  }, null);

  async function gerar() {
    setGerando(true);
    try {
      const r = await prof.copilotoGerarPlano(paciente.id_paciente, anotacoes.trim());
      definirDados(r);
    } catch (e) {
      Alert.alert('Não foi possível gerar', e.message);
    } finally {
      setGerando(false);
    }
  }

  const plano = dados?.plano;
  const alertas = plano?.analise?.triagem?.alertas || [];
  const passos = plano?.analise?.proximosPassos || [];

  return (
    <Tela voltar titulo="Orientação de conduta" subtitulo={paciente.nome}>
      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      {dados ? (
        <>
          <Campo rotulo="Suas anotações sobre o paciente" value={anotacoes} onChangeText={setAnotacoes} multiline placeholder="Queixas, achados do exame, hipóteses…" />
          <Botao rotulo={plano ? 'Atualizar orientação' : 'Gerar orientação'} onPress={gerar} carregando={gerando} />

          {(dados.laudos || []).length > 0 ? (
            <>
              <Text style={texto.subtitulo}>Laudos considerados</Text>
              {dados.laudos.map((l) => (
                <Cartao key={l.idDocumento}>
                  <Text style={texto.corpo}>{l.nomeArquivo}</Text>
                  <Text style={texto.legenda}>{l.dataUpload} · {l.lido ? 'lido pela IA' : l.erro || 'ainda não lido'}</Text>
                  {l.resumo ? <Text style={texto.corpo}>{l.resumo}</Text> : null}
                </Cartao>
              ))}
            </>
          ) : null}

          {alertas.map((a, i) => (
            <Cartao key={i} style={{ backgroundColor: cores.alerta.fundo }}>
              <Text style={{ color: cores.alerta.texto, fontWeight: '600' }}>⚠ {a.descricao}</Text>
              <Text style={{ color: cores.alerta.texto }}>Conduta: {a.conduta}</Text>
            </Cartao>
          ))}
          {passos.length > 0 ? (
            <Cartao>
              <Text style={texto.subtitulo}>Próximos passos</Text>
              {passos.map((p, i) => <Text key={i} style={texto.corpo}>• {p}</Text>)}
            </Cartao>
          ) : null}
          {plano?.ia?.resposta ? (
            <Cartao>
              <Text style={texto.subtitulo}>Orientação da IA</Text>
              <Text style={texto.corpo}>{plano.ia.resposta}</Text>
            </Cartao>
          ) : null}
          <Text style={[texto.legenda, { textAlign: 'center' }]}>Ferramenta de apoio. Não substitui o julgamento clínico.</Text>
        </>
      ) : null}
    </Tela>
  );
}
