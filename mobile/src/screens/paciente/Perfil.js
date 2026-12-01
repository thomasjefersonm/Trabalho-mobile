import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Tela } from '../../components';
import { useSessao } from '../../contexts/Sessao';
import { useCarregar } from '../../hooks';
import * as paciente from '../../services/paciente';
import { cores, texto } from '../../theme';
import { iniciais } from '../../utils/formatar';

const ITENS = [
  { rotulo: 'Dados pessoais', icone: 'create-outline', tela: 'DadosPessoais' },
  { rotulo: 'Histórico de atendimentos', icone: 'time-outline', tela: 'HistoricoPaciente' },
  { rotulo: 'Contatos da clínica', icone: 'call-outline', tela: 'Contatos' },
  { rotulo: 'Termos e privacidade', icone: 'lock-closed-outline', tela: 'Termos' },
];

export default function Perfil({ navigation }) {
  const { usuario, sair } = useSessao();
  const { dados: eu } = useCarregar(() => paciente.meuPerfil().catch(() => null), null);
  const nome = eu?.nome || usuario?.nome || 'Paciente';

  return (
    <Tela>
      <View style={styles.topo}>
        {eu?.foto_base64 ? (
          <Image source={{ uri: eu.foto_base64 }} style={styles.foto} />
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarTexto}>{iniciais(nome)}</Text>
          </View>
        )}
        <Text style={texto.titulo}>{nome}</Text>
        <Text style={texto.legenda}>{eu?.email || usuario?.email}</Text>
      </View>

      <Cartao>
        {ITENS.map((i) => (
          <Pressable key={i.rotulo} style={styles.item} onPress={() => navigation.navigate(i.tela)} accessibilityRole="button">
            <Ionicons name={i.icone} size={20} color={cores.marca.primaria} />
            <Text style={[texto.corpo, { flex: 1, color: cores.texto.principal }]}>{i.rotulo}</Text>
            <Ionicons name="chevron-forward" size={18} color={cores.texto.desabilitado} />
          </Pressable>
        ))}
      </Cartao>

      <Botao rotulo="Sair da conta" variante="secundario" onPress={sair} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: 'center', gap: 6, marginTop: 12 },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: cores.marca.primaria, alignItems: 'center', justifyContent: 'center' },
  foto: { width: 84, height: 84, borderRadius: 42 },
  avatarTexto: { fontSize: 28, fontWeight: '700', color: cores.texto.inverso },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
});
