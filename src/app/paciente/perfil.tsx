import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Tela } from '@/components';
import { useSessao } from '@/contexts/Sessao';
import { cores, texto } from '@/theme';
import { iniciais } from '@/utils/formatar';

const ITENS = [
  { rotulo: 'Dados pessoais', icone: 'create-outline' },
  { rotulo: 'Histórico de atendimentos', icone: 'time-outline' },
  { rotulo: 'Contatos da clínica', icone: 'call-outline' },
  { rotulo: 'Termos e privacidade', icone: 'lock-closed-outline' },
] as const;

export default function Perfil() {
  const { usuario, sair } = useSessao();
  const nome = usuario?.nome ?? 'Paciente';

  return (
    <Tela>
      <View style={styles.topo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>{iniciais(nome)}</Text>
        </View>
        <Text style={texto.titulo}>{nome}</Text>
        <Text style={texto.legenda}>{usuario?.email || 'mariana.souza@email.com'}</Text>
      </View>

      <Cartao>
        {ITENS.map((i) => (
          <View key={i.rotulo} style={styles.item}>
            <Ionicons name={i.icone} size={20} color={cores.marca.primaria} />
            <Text style={[texto.corpo, { flex: 1, color: cores.texto.principal }]}>{i.rotulo}</Text>
            <Ionicons name="chevron-forward" size={18} color={cores.texto.desabilitado} />
          </View>
        ))}
      </Cartao>

      <Botao
        rotulo="Sair da conta"
        variante="secundario"
        onPress={async () => {
          await sair();
          router.replace('/login');
        }}
      />
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: 'center', gap: 6, marginTop: 12 },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: cores.marca.primaria, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { fontSize: 28, fontWeight: '700', color: cores.texto.inverso },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
});
