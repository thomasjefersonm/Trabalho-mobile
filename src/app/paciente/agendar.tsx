import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Botao, Campo, Cartao, Opcoes, Tela } from '@/components';
import { datasDisponiveis, horariosDisponiveis } from '@/data/mock';
import { cores, espaco, texto } from '@/theme';
import type { TipoAtendimento } from '@/types';
import { dia, diaDaSemana } from '@/utils/formatar';

const TIPOS = ['Fisioterapia', 'Pilates', 'Ambos'] as const;

export default function Agendar() {
  const [tipo, setTipo] = useState<TipoAtendimento>('Fisioterapia');
  const [data, setData] = useState<string | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [obs, setObs] = useState('');
  const [enviado, setEnviado] = useState(false);

  // TODO (Entrega 3): buscar datas/horários em GET /api/paciente/disponibilidade
  // e enviar com POST /api/paciente/agendamentos.
  if (enviado && data && hora) {
    return (
      <Tela>
        <View style={styles.sucesso}>
          <Ionicons name="checkmark-circle" size={88} color={cores.marca.destaque} />
          <Text style={texto.titulo}>Solicitação enviada!</Text>
          <Text style={[texto.corpo, { textAlign: 'center' }]}>
            Seu agendamento está aguardando a validação da profissional.
          </Text>
        </View>
        <Cartao>
          <Text style={texto.corpo}>Atendimento: {tipo}</Text>
          <Text style={texto.corpo}>Data: {diaDaSemana(data)}, {dia(data)}</Text>
          <Text style={texto.corpo}>Horário: {hora}</Text>
        </Cartao>
        <Botao rotulo="Ver minhas consultas" onPress={() => router.navigate('/paciente/inicio')} />
        <Botao rotulo="Novo agendamento" variante="texto" onPress={() => { setEnviado(false); setData(null); setHora(null); setObs(''); }} />
      </Tela>
    );
  }

  return (
    <Tela titulo="Agendar consulta" subtitulo="Escolha o tipo, a data e um dos horários liberados pela profissional.">
      <Text style={texto.subtitulo}>Tipo de atendimento</Text>
      <Opcoes opcoes={TIPOS} valor={tipo} aoMudar={setTipo} />

      <Text style={texto.subtitulo}>Datas disponíveis</Text>
      <Opcoes opcoes={datasDisponiveis} valor={data} aoMudar={setData} rotulo={(d) => `${diaDaSemana(d)}\n${dia(d)}`} />

      <Text style={texto.subtitulo}>Horários disponíveis</Text>
      <Opcoes opcoes={horariosDisponiveis} valor={hora} aoMudar={setHora} colunas={3} />

      <Campo rotulo="Observações" value={obs} onChangeText={setObs} placeholder="Conte o que está sentindo…" multiline />

      <Botao rotulo="Solicitar agendamento" desabilitado={!data || !hora} onPress={() => setEnviado(true)} />
      <Text style={[texto.legenda, { textAlign: 'center' }]}>Sua solicitação passa pela validação da profissional.</Text>
    </Tela>
  );
}

const styles = StyleSheet.create({
  sucesso: { alignItems: 'center', gap: espaco.md, marginTop: espaco.xxl },
});
