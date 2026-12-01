import { useState } from 'react';
import { Alert, Text } from 'react-native';

import { Botao, Campo, Endereco, Opcoes, Tela } from '../components';
import { useSessao } from '../contexts/Sessao';
import { cores } from '../theme';
import { brParaIso, mascaraCpf, mascaraData, mascaraTelefone, somenteNumeros } from '../utils/formatar';
import { limparNome, validarCpf, validarDataBR, validarEmail, validarEndereco, validarNome, validarSenha, validarTelefone } from '../utils/validar';

const VAZIO = { nome: '', cpf: '', nascimento: '', email: '', telefone: '', senha: '', confirmar: '', cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '' };

export default function Cadastro({ route }) {
  const { cadastrar } = useSessao();
  const [perfil, setPerfil] = useState(route?.params?.perfil || 'paciente');
  const [form, setForm] = useState(VAZIO);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const mudar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  // Mesmas regras do cadastro do sistema web
  function validar() {
    return (
      validarNome(form.nome, 'O nome') ||
      validarCpf(form.cpf) ||
      validarDataBR(form.nascimento, 'nascimento') ||
      validarEmail(form.email) ||
      validarTelefone(form.telefone) ||
      validarEndereco(form) ||
      validarSenha(form.senha) ||
      (form.senha !== form.confirmar ? 'As senhas não conferem.' : null)
    );
  }

  async function aoCadastrar() {
    const problema = validar();
    setErro(problema);
    if (problema) return;
    setCarregando(true);
    try {
      const { confirmar, ...dados } = form;
      await cadastrar(
        {
          ...dados,
          nome: dados.nome.replace(/\s+/g, ' ').trim(),
          email: dados.email.trim().toLowerCase(),
          cpf: somenteNumeros(dados.cpf),
          nascimento: brParaIso(dados.nascimento),
          telefone: somenteNumeros(dados.telefone),
          cep: somenteNumeros(dados.cep),
        },
        perfil,
      );
    } catch (e) {
      Alert.alert('Não foi possível cadastrar', e.message);
      setCarregando(false);
    }
  }

  return (
    <Tela voltar titulo="Criar conta" subtitulo="Cadastre-se para usar o aplicativo.">
      <Opcoes opcoes={['paciente', 'profissional']} valor={perfil} aoMudar={setPerfil} rotulo={(p) => (p === 'paciente' ? 'Sou paciente' : 'Sou profissional')} />
      <Campo rotulo="Nome completo" value={form.nome} onChangeText={(t) => mudar('nome', limparNome(t))} autoCapitalize="words" maxLength={100} />
      <Campo rotulo="CPF" value={form.cpf} onChangeText={(t) => mudar('cpf', mascaraCpf(t))} keyboardType="number-pad" placeholder="000.000.000-00" maxLength={14} />
      <Campo rotulo="Data de nascimento" value={form.nascimento} onChangeText={(t) => mudar('nascimento', mascaraData(t))} keyboardType="number-pad" placeholder="dd/mm/aaaa" maxLength={10} />
      <Campo rotulo="E-mail" value={form.email} onChangeText={(t) => mudar('email', t.replace(/\s/g, ''))} keyboardType="email-address" autoCapitalize="none" maxLength={120} />
      <Campo rotulo="Telefone / WhatsApp" value={form.telefone} onChangeText={(t) => mudar('telefone', mascaraTelefone(t))} keyboardType="phone-pad" placeholder="(00) 00000-0000" maxLength={15} />
      <Endereco valores={form} aoMudar={mudar} />
      <Campo rotulo="Senha (8+ caracteres, com letras e números)" value={form.senha} onChangeText={(t) => mudar('senha', t)} secureTextEntry maxLength={72} />
      <Campo rotulo="Confirmar senha" value={form.confirmar} onChangeText={(t) => mudar('confirmar', t)} secureTextEntry maxLength={72} />
      {erro ? <Text style={{ color: cores.erro.texto, fontSize: 13 }}>{erro}</Text> : null}
      <Botao rotulo="Cadastrar" onPress={aoCadastrar} carregando={carregando} />
    </Tela>
  );
}
