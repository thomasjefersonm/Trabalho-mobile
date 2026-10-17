import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Cartao, SeloStatus, Tela } from '@/components';
import { useSessao } from '@/contexts/Sessao';
import { consultasPaciente } from '@/data/mock';
import { cores, espaco, raio, texto } from '@/theme';
import { dia, diaDaSemana, mes } from '@/utils/formatar';

export default function InicioPaciente() {
  const { usuario } = useSessao();
  const primeiroNome = (usuario?.nome ?? 'Paciente').split(' ')[0];
  const proxima = consultasPaciente.find((c) => c.status === 'Confirmado');

  return (
    <Tela titulo={`Olá, ${primeiroNome}`} subtitulo="Acompanhe suas sessões e agendamentos.">
      {proxima ? (
        <View style={styles.destaque}>
          <View style={styles.linhaEntre}>
            <Text style={styles.rotuloDestaque}>PRÓXIMA SESSÃO</Text>
            <SeloStatus status={proxima.status} />
          </View>
          <Text style={styles.tituloDestaque}>{proxima.tipo}</Text>
          <Text style={styles.metaDestaque}>
            {diaDaSemana(proxima.data)}, {dia(proxima.data)} {mes(proxima.data).toLowerCase()} · {proxima.hora}
          </Text>
        </View>
      ) : null}

      <View style={styles.atalhos}>
        {[
          { rotulo: 'Agendar', icone: 'calendar-outline', rota: '/paciente/agendar' },
          { rotulo: 'Documentos', icone: 'folder-outline', rota: '/paciente/documentos' },
          { rotulo: 'Pagamentos', icone: 'card-outline', rota: '/paciente/financeiro' },
        ].map((a) => (
          <Cartao key={a.rotulo} style={styles.atalho} onPress={() => router.push(a.rota as never)}>
            <Ionicons name={a.icone as never} size={22} color={cores.marca.primaria} />
            <Text style={styles.atalhoTexto}>{a.rotulo}</Text>
          </Cartao>
        ))}
      </View>

      <View style={styles.aviso}>
        <Ionicons name="warning-outline" size={18} color={cores.alerta.texto} />
        <Text style={styles.avisoTexto}>Para reagendar ou cancelar, fale com a clínica pelo WhatsApp.</Text>
      </View>

      <Text style={texto.subtitulo}>Minhas consultas</Text>
      {consultasPaciente.map((c) => (
        <Cartao key={c.id} style={styles.consulta}>
          <View style={styles.data}>
            <Text style={styles.dataDia}>{dia(c.data)}</Text>
            <Text style={styles.dataMes}>{mes(c.data)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={texto.subtitulo}>{c.tipo}</Text>
            <Text style={texto.legenda}>
              {diaDaSemana(c.data)} · {c.hora}
            </Text>
          </View>
          <SeloStatus status={c.status} />
        </Cartao>
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  destaque: { backgroundColor: cores.marca.primaria, borderRadius: raio.xl, padding: espaco.xl, gap: espaco.sm },
  linhaEntre: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rotuloDestaque: { fontSize: 11, fontWeight: '600', color: cores.marca.suave },
  tituloDestaque: { fontSize: 22, fontWeight: '700', color: cores.texto.inverso },
  metaDestaque: { fontSize: 13, color: cores.texto.inverso },
  atalhos: { flexDirection: 'row', gap: espaco.md },
  atalho: { flex: 1, alignItems: 'center', paddingVertical: espaco.lg },
  atalhoTexto: { fontSize: 12, fontWeight: '600', color: cores.texto.principal },
  aviso: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: raio.md, backgroundColor: cores.alerta.fundo },
  avisoTexto: { flex: 1, fontSize: 12, lineHeight: 18, color: cores.alerta.texto },
  consulta: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  data: { backgroundColor: cores.marca.fundoSuave, borderRadius: raio.sm, paddingVertical: 8, paddingHorizontal: 12, alignItems: 'center' },
  dataDia: { fontSize: 18, fontWeight: '700', color: cores.marca.primaria },
  dataMes: { fontSize: 10, fontWeight: '600', color: cores.marca.primaria },
});
