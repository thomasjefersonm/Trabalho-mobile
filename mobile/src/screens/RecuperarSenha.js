import { useState } from 'react';
import { Alert, Text } from 'react-native';

import { Botao, Campo, Tela } from '../components';
import { pedirRecuperacao, redefinirSenha } from '../services/auth';
import { texto } from '../theme';
import { validarEmail, validarSenha } from '../utils/validar';

export default function RecuperarSenha({ navigation, route }) {
  const perfil = route.params?.perfil || 'paciente';
  const [etapa, setEtapa] = useState(1);
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviarPedido() {
    const problema = validarEmail(email);
    if (problema) return Alert.alert('Atenção', problema);
    setCarregando(true);
    try {
      const resposta = await pedirRecuperacao(email, perfil);
      // Na área da profissional o backend devolve o código direto (sem e-mail)
      if (resposta?.resetToken) setToken(resposta.resetToken);
      setEtapa(2);
    } catch (e) {
      Alert.alert('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  }

  async function trocarSenha() {
    if (!token.trim()) return Alert.alert('Atenção', 'Cole o código recebido por e-mail.');
    const problemaSenha = validarSenha(novaSenha);
    if (problemaSenha) return Alert.alert('Atenção', problemaSenha);
    setCarregando(true);
    try {
      await redefinirSenha(token, novaSenha, perfil);
      Alert.alert('Pronto!', 'Senha redefinida. Entre com a nova senha.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (e) {
      Alert.alert('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <Tela voltar titulo="Recuperar senha" subtitulo={etapa === 1 ? 'Informe o e-mail da sua conta.' : 'Defina a nova senha.'}>
      {etapa === 1 ? (
        <>
          <Campo rotulo="E-mail" value={email} onChangeText={(v) => setEmail(v.replace(/\s/g, ''))} maxLength={120} keyboardType="email-address" autoCapitalize="none" />
          <Botao rotulo="Enviar" onPress={enviarPedido} carregando={carregando} />
        </>
      ) : (
        <>
          <Text style={texto.corpo}>Enviamos um link de redefinição para o seu e-mail. Copie o código (token) do link e cole abaixo.</Text>
          <Campo rotulo="Código (token)" value={token} onChangeText={setToken} autoCapitalize="none" />
          <Campo rotulo="Nova senha" value={novaSenha} onChangeText={setNovaSenha} secureTextEntry maxLength={72} />
          <Botao rotulo="Redefinir senha" onPress={trocarSenha} carregando={carregando} />
        </>
      )}
    </Tela>
  );
}
