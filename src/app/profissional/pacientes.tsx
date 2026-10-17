import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Cartao, Tela } from '@/components';
import { pacientes } from '@/data/mock';
import { cores, raio, texto } from '@/theme';
import { iniciais } from '@/utils/formatar';

export default function Pacientes() {
  const [busca, setBusca] = useState('');
  const filtrados = pacientes.filter((p) => p.nome.toLowerCase().includes(busca.toLowerCase()));

  return (
    <Tela titulo="Pacientes" subtitulo={`${pacientes.length} pacientes ativos`}>
      <View style={styles.busca}>
        <Ionicons name="search" size={18} color={cores.texto.suave} />
        <TextInput
          value={busca}
          onChangeText={setBusca}
          placeholder="Buscar por nome"
          placeholderTextColor={cores.texto.desabilitado}
          style={{ flex: 1, fontSize: 14, color: cores.texto.principal }}
        />
      </View>
      {filtrados.map((p) => (
        <Cartao
          key={p.id}
          style={styles.linha}
          onPress={() => router.push({ pathname: '/profissional/paciente/[id]', params: { id: String(p.id) } })}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarTexto}>{iniciais(p.nome)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo}>{p.nome}</Text>
            <Text style={texto.legenda}>CPF {p.cpfMascarado}</Text>
            <Text style={styles.ultima}>Última sessão: {p.ultimaSessao}</Text>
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
