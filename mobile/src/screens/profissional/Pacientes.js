import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Botao, Cartao, Carregando, ErroCarregar, Tela, Vazio } from '../../components';
import { useCarregar } from '../../hooks';
import * as prof from '../../services/profissional';
import { cores, raio, texto } from '../../theme';
import { iniciais, mascararCpf } from '../../utils/formatar';

export default function Pacientes({ navigation }) {
  const [busca, setBusca] = useState('');
  const { dados, carregando, erro, atualizando, recarregar, tentarDeNovo } = useCarregar(() => prof.listarPacientes(), []);

  const termo = busca.trim().toLowerCase();
  const filtrados = dados.filter((p) => p.nome.toLowerCase().includes(termo) || String(p.cpf || '').includes(termo.replace(/\D/g, '') || '§'));

  return (
    <Tela titulo="Pacientes" subtitulo={`${dados.length} pacientes cadastrados`} aoAtualizar={recarregar} atualizando={atualizando}>
      <View style={styles.busca}>
        <Ionicons name="search" size={18} color={cores.texto.suave} />
        <TextInput value={busca} onChangeText={setBusca} placeholder="Buscar por nome ou CPF" placeholderTextColor={cores.texto.desabilitado} style={{ flex: 1, fontSize: 14, color: cores.texto.principal }} />
      </View>
      <Botao rotulo="+ Novo paciente" onPress={() => navigation.navigate('PacienteForm')} />

      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      {!carregando && !erro && filtrados.length === 0 ? <Vazio mensagem="Nenhum paciente encontrado." icone="people-outline" /> : null}

      {filtrados.map((p) => (
        <Cartao key={p.id_paciente} style={styles.linha} onPress={() => navigation.navigate('FichaPaciente', { id: p.id_paciente })}>
          <View style={styles.avatar}>
            <Text style={styles.avatarTexto}>{iniciais(p.nome)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo}>{p.nome}</Text>
            <Text style={texto.legenda}>CPF {mascararCpf(p.cpf)}</Text>
            <Text style={styles.ultima}>{[p.cidade, p.estado].filter(Boolean).join('/') || p.telefone}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={cores.texto.desabilitado} />
        </Cartao>
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  busca: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, paddingHorizontal: 14, borderRadius: raio.md, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.fundo.card },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: cores.marca.suave, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { fontSize: 15, fontWeight: '600', color: cores.marca.escura },
  ultima: { fontSize: 11, fontWeight: '500', color: cores.marca.primaria },
});
