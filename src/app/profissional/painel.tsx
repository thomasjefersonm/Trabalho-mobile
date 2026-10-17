import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Cartao, SeloStatus, Tela } from '@/components';
import { agendaHoje, pacientes, solicitacoes } from '@/data/mock';
import { cores, espaco, raio, texto } from '@/theme';

export default function Painel() {
  const indicadores = [
    { valor: agendaHoje.length, rotulo: 'Consultas hoje', rota: '/profissional/agenda' },
    { valor: pacientes.length, rotulo: 'Pacientes', rota: '/profissional/pacientes' },
    { valor: solicitacoes.length, rotulo: 'Solicitações', rota: '/profissional/solicitacoes' },
  ];

  return (
    <Tela titulo="Olá, Luana!" subtitulo="Seja bem-vinda ao seu sistema de gestão clínica.">
      <View style={styles.indicadores}>
        {indicadores.map((i, n) => (
          <Cartao key={i.rotulo} style={[styles.indicador, n === 0 && styles.indicadorAtivo]} onPress={() => router.push(i.rota as never)}>
            <Text style={[styles.numero, n === 0 && { color: cores.texto.inverso }]}>{i.valor}</Text>
            <Text style={[texto.legenda, n === 0 && { color: cores.marca.suave }]}>{i.rotulo}</Text>
          </Cartao>
        ))}
      </View>

      <Cartao style={styles.copiloto} onPress={() => router.push('/profissional/copiloto')}>
        <Ionicons name="sparkles" size={24} color={cores.marca.primaria} />
        <View style={{ flex: 1 }}>
          <Text style={[texto.subtitulo, { color: cores.marca.escura }]}>Copiloto clínico</Text>
          <Text style={texto.legenda}>Tire dúvidas de casos com apoio da IA</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={cores.marca.primaria} />
      </Cartao>

      <Text style={texto.subtitulo}>Agenda de hoje</Text>
      {agendaHoje.map((a) => (
        <Cartao key={a.id} style={styles.linha}>
          <Text style={styles.hora}>{a.hora}</Text>
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo}>{a.paciente}</Text>
            <Text style={texto.legenda}>{a.tipo}</Text>
          </View>
          <SeloStatus status={a.status} />
        </Cartao>
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  indicadores: { flexDirection: 'row', gap: espaco.md },
  indicador: { flex: 1 },
  indicadorAtivo: { backgroundColor: cores.marca.primaria, borderColor: cores.marca.primaria },
  numero: { fontSize: 22, fontWeight: '700', color: cores.texto.principal },
  copiloto: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: cores.marca.fundoSuave, borderColor: cores.marca.suave, borderRadius: raio.xl },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hora: { fontSize: 14, fontWeight: '700', color: cores.marca.primaria },
});
