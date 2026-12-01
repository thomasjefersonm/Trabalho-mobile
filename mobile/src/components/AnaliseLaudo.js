import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import * as prof from '../services/profissional';
import { cores, raio, texto } from '../theme';
import { Botao } from './Botao';

// Markdown mínimo do backend: títulos (#), listas (-, •, 1.) e **negrito** viram texto simples
function linhas(markdown) {
  return String(markdown || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const titulo = /^#{1,6}\s+(.*)$/.exec(l);
      if (titulo) return { tipo: 'titulo', texto: titulo[1].replace(/\*\*/g, '') };
      const item = /^(?:[-*•]|\d+[.)])\s+(.*)$/.exec(l);
      if (item) return { tipo: 'item', texto: `• ${item[1].replace(/\*\*/g, '')}` };
      return { tipo: 'p', texto: l.replace(/\*\*/g, '') };
    });
}

/** Botão "Analisar laudo com IA": resume o laudo anexado ao agendamento (Copiloto) e sugere o que validar. */
export function AnaliseLaudo({ idAgendamento }) {
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState(null);

  async function analisar() {
    setCarregando(true);
    try {
      setResultado((await prof.copilotoLaudo(idAgendamento)) || { analise: 'Nenhum laudo para analisar.' });
    } catch (e) {
      setResultado({ erro: e.message });
    } finally {
      setCarregando(false);
    }
  }

  if (resultado?.iaHabilitada === false) return null;

  return (
    <View style={{ gap: 10 }}>
      <Botao rotulo={resultado ? 'Analisar de novo' : 'Analisar laudo com IA'} variante="secundario" onPress={analisar} carregando={carregando} />
      {resultado ? (
        <View style={styles.caixa}>
          <Text style={[texto.subtitulo, { color: cores.marca.escura }]}>Análise do laudo · IA</Text>
          {(resultado.alertas || []).map((a, i) => (
            <Text key={i} style={{ color: cores.alerta.texto }}>⚠ {a.descricao} — {a.conduta}</Text>
          ))}
          {linhas(resultado.analise).map((l, i) => (
            <Text key={i} style={l.tipo === 'titulo' ? { fontWeight: '700', color: cores.texto.principal, marginTop: 4 } : texto.corpo}>{l.texto}</Text>
          ))}
          {resultado.erro ? <Text style={{ color: cores.erro.texto }}>Não consegui analisar o laudo: {resultado.erro}</Text> : null}
          <Text style={texto.legenda}>Gerado por IA a partir do laudo. Confira o documento original: não substitui a sua avaliação.</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: { backgroundColor: cores.marca.fundoSuave, borderColor: cores.marca.suave, borderWidth: 1, borderRadius: raio.lg, padding: 14, gap: 6 },
});
