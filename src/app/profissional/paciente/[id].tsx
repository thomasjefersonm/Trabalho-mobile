import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Botao, Cartao, Selo, Tela } from '@/components';
import { pacientes } from '@/data/mock';
import { cores, texto } from '@/theme';

export default function FichaPaciente() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const paciente = pacientes.find((p) => String(p.id) === id);

  // TODO (Entrega 3): GET /api/pacientes/:id e GET /api/historico
  return (
    <Tela titulo={paciente?.nome ?? 'Paciente'} subtitulo={paciente?.modalidade}>
      <Cartao>
        <Text style={[texto.legenda, { fontWeight: '600' }]}>Queixa principal</Text>
        <Text style={texto.corpo}>Lombalgia crônica há 8 meses, piora ao acordar e após longos períodos sentada.</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Selo texto="Lombalgia" fundo={cores.marca.fundoSuave} cor={cores.marca.escura} />
          <Selo texto="Postura" fundo={cores.marca.fundoSuave} cor={cores.marca.escura} />
        </View>
      </Cartao>
      <Text style={texto.subtitulo}>Últimas sessões</Text>
      <Cartao>
        <Text style={texto.subtitulo}>Pilates · Sessão 8</Text>
        <Text style={texto.corpo}>Mobilidade de quadril, fortalecimento de core. Dor 2/10.</Text>
      </Cartao>
      <Botao rotulo="Registrar nova sessão" />
      <Botao rotulo="Voltar" variante="texto" onPress={() => router.back()} />
    </Tela>
  );
}
