import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';

import { Botao, Cartao, Carregando, ErroCarregar, Tela } from '../../components';
import { useCarregar } from '../../hooks';
import * as paciente from '../../services/paciente';
import { cores, texto } from '../../theme';
import { mascaraTelefone, somenteNumeros } from '../../utils/formatar';

export default function Contatos() {
  const { dados: c, carregando, erro, tentarDeNovo } = useCarregar(() => paciente.clinica(), null);

  const endereco = c ? [c.logradouro, c.numero, c.bairro, c.cidade && `${c.cidade}/${c.estado}`].filter(Boolean).join(', ') : '';
  const telefone = somenteNumeros(c?.telefone);

  const abrir = (url) => Linking.openURL(url).catch(() => Alert.alert('Não foi possível abrir', 'Tente novamente.'));

  return (
    <Tela voltar titulo="Contatos da clínica" subtitulo="Fale com a gente ou venha nos visitar.">
      {carregando ? <Carregando /> : null}
      {erro ? <ErroCarregar mensagem={erro} aoTentar={tentarDeNovo} /> : null}
      {c ? (
        <>
          <Cartao>
            <Linha icone="person-outline" rotulo="Profissional" valor={c.nome} />
            <Linha icone="call-outline" rotulo="Telefone / WhatsApp" valor={mascaraTelefone(c.telefone || '')} />
            <Linha icone="mail-outline" rotulo="E-mail" valor={c.email} />
            <Linha icone="location-outline" rotulo="Endereço" valor={endereco || '—'} />
          </Cartao>
          {telefone ? <Botao rotulo="Chamar no WhatsApp" onPress={() => abrir(`https://wa.me/55${telefone}`)} /> : null}
          {telefone ? <Botao rotulo="Ligar" variante="secundario" onPress={() => abrir(`tel:${telefone}`)} /> : null}
          {endereco ? <Botao rotulo="Abrir no mapa" variante="secundario" onPress={() => abrir(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`)} /> : null}
        </>
      ) : null}
    </Tela>
  );
}

function Linha({ icone, rotulo, valor }) {
  return (
    <View style={styles.linha}>
      <Ionicons name={icone} size={20} color={cores.marca.primaria} />
      <View style={{ flex: 1 }}>
        <Text style={texto.legenda}>{rotulo}</Text>
        <Text style={[texto.corpo, { color: cores.texto.principal }]}>{valor || '—'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
});
