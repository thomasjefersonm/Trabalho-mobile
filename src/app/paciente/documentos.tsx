import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Selo, Tela } from '@/components';
import { documentos, prescricao } from '@/data/mock';
import { cores, texto } from '@/theme';

export default function Documentos() {
  return (
    <Tela titulo="Documentos" subtitulo="Envie exames e receitas e acompanhe suas prescrições.">
      {/* TODO (Entrega 3): selecionar arquivo com expo-document-picker e enviar para /api/documentos */}
      <Botao rotulo="Enviar novo documento" />

      {documentos.map((d) => (
        <Cartao key={d.id} style={styles.linha}>
          <Ionicons name="document-text-outline" size={22} color={cores.marca.primaria} />
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo}>{d.nome}</Text>
            <Text style={texto.legenda}>{d.tipo}</Text>
          </View>
          {d.avaliado ? (
            <Selo texto="Avaliado" fundo={cores.marca.suave} cor={cores.marca.escura} />
          ) : (
            <Selo texto="Em análise" fundo={cores.alerta.fundo} cor={cores.alerta.texto} />
          )}
        </Cartao>
      ))}

      <Text style={texto.subtitulo}>Prescrição atual</Text>
      <Cartao>
        {prescricao.map((p) => (
          <View key={p.exercicio} style={styles.linha}>
            <Ionicons name="checkmark-circle-outline" size={18} color={cores.marca.destaque} />
            <Text style={[texto.corpo, { flex: 1 }]}>{p.exercicio}</Text>
            <Text style={styles.series}>{p.series}</Text>
          </View>
        ))}
      </Cartao>
    </Tela>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  series: { fontSize: 13, fontWeight: '600', color: cores.marca.primaria },
});
