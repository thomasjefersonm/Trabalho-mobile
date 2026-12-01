import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { baixarDocumento } from '../services/profissional';
import { cores, texto } from '../theme';
import { dataBR } from '../utils/formatar';
import { Cartao } from './Cartao';
import { useVisualizador } from './Visualizador';

/** Documento enviado pelo paciente (visão da profissional): imagem abre no app, PDF abre no leitor do celular. */
export function LinhaDocumento({ doc }) {
  const { abrir, abrindo, visualizador } = useVisualizador();
  const imagem = String(doc.tipo_arquivo || '').startsWith('image');

  return (
    <>
      <Cartao onPress={() => abrir(doc, baixarDocumento)} style={styles.linha}>
        <Ionicons name={imagem ? 'image-outline' : 'document-text-outline'} size={22} color={cores.marca.primaria} />
        <View style={{ flex: 1 }}>
          <Text style={texto.corpo} numberOfLines={1}>{doc.nome_arquivo}</Text>
          <Text style={texto.legenda}>Enviado em {dataBR(doc.data_upload)} · toque para abrir</Text>
        </View>
        {abrindo ? <ActivityIndicator color={cores.marca.primaria} /> : <Ionicons name={imagem ? 'eye-outline' : 'open-outline'} size={20} color={cores.marca.primaria} />}
      </Cartao>
      {visualizador}
    </>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
