import { View } from 'react-native';

import { buscarCep } from '../services/cep';
import { mascaraCep } from '../utils/formatar';

import { Campo } from './Campo';

/** Bloco de endereço com busca automática por CEP (ViaCEP). `valores` e `aoMudar(campo, valor)`. */
export function Endereco({ valores, aoMudar }) {
  async function aoDigitarCep(texto) {
    const cep = mascaraCep(texto);
    aoMudar('cep', cep);
    if (cep.length === 9) {
      const achado = await buscarCep(cep);
      if (achado) {
        aoMudar('logradouro', achado.logradouro);
        aoMudar('bairro', achado.bairro);
        aoMudar('cidade', achado.cidade);
        aoMudar('estado', achado.estado);
      }
    }
  }

  return (
    <View style={{ gap: 12 }}>
      <Campo rotulo="CEP" value={valores.cep || ''} onChangeText={aoDigitarCep} placeholder="00000-000" keyboardType="number-pad" />
      <Campo rotulo="Rua" value={valores.logradouro || ''} onChangeText={(t) => aoMudar('logradouro', t)} maxLength={120} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Campo rotulo="Número" value={valores.numero || ''} onChangeText={(t) => aoMudar('numero', t)} maxLength={10} />
        </View>
        <View style={{ flex: 2 }}>
          <Campo rotulo="Complemento" value={valores.complemento || ''} onChangeText={(t) => aoMudar('complemento', t)} maxLength={120} />
        </View>
      </View>
      <Campo rotulo="Bairro" value={valores.bairro || ''} onChangeText={(t) => aoMudar('bairro', t)} maxLength={80} />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 2 }}>
          <Campo rotulo="Cidade" value={valores.cidade || ''} onChangeText={(t) => aoMudar('cidade', t)} maxLength={80} />
        </View>
        <View style={{ flex: 1 }}>
          <Campo rotulo="UF" value={valores.estado || ''} onChangeText={(t) => aoMudar('estado', t.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 2))} autoCapitalize="characters" />
        </View>
      </View>
    </View>
  );
}
