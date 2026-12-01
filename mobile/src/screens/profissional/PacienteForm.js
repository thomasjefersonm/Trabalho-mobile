import { useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';

import { Botao, Campo, Carregando, Endereco, Tela } from '../../components';
import * as prof from '../../services/profissional';
import { cores } from '../../theme';
import { brParaIso, dataBR, mascaraCep, mascaraCpf, mascaraData, mascaraTelefone, somenteNumeros } from '../../utils/formatar';
import { limparNome, validarCpf, validarDataBR, validarEmail, validarEndereco, validarNome, validarSenha, validarTelefone } from '../../utils/validar';

const VAZIO = { nome: '', cpf: '', nascimento: '', email: '', telefone: '', senha: '', cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '' };

/** Cadastro (CREATE) e edição (UPDATE) de paciente. Com route.params.id, edita. */
export default function PacienteForm({ navigation, route }) {
  const id = route.params?.id;
  const [form, setForm] = useState(VAZIO);
  const [carregando, setCarregando] = useState(!!id);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (!id) return;
    prof
      .buscarPaciente(id)
      .then((p) =>
        setForm({
          ...VAZIO,
          ...p,
          cpf: p.cpf_mascarado || '',
          nascimento: dataBR(p.nascimento),
          telefone: mascaraTelefone(p.telefone || ''),
          cep: mascaraCep(p.cep || ''),
        }),
      )
      .catch((e) => Alert.alert('Erro', e.message))
      .finally(() => setCarregando(false));
  }, [id]);

  const mudar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  // Mesmas regras do cadastro do sistema web
  function validar() {
    return (
      validarNome(form.nome, 'O nome') ||
      (!id ? validarCpf(form.cpf) : null) ||
      validarDataBR(form.nascimento, 'nascimento') ||
      (!id ? validarEmail(form.email) : null) ||
      validarTelefone(form.telefone) ||
      validarEndereco(form) ||
      (!id ? validarSenha(form.senha) : null)
    );
  }

  async function salvar() {
    const problema = validar();
    setErro(problema);
    if (problema) return;
    setSalvando(true);
    try {
      const corpo = {
        nome: form.nome.replace(/\s+/g, ' ').trim(),
        nascimento: brParaIso(form.nascimento),
        telefone: somenteNumeros(form.telefone),
        cep: somenteNumeros(form.cep),
        logradouro: form.logradouro,
        numero: form.numero,
        bairro: form.bairro,
        complemento: form.complemento,
        cidade: form.cidade,
        estado: form.estado,
      };
      if (id) {
        await prof.atualizarPaciente(id, corpo);
      } else {
        await prof.criarPaciente({ ...corpo, cpf: somenteNumeros(form.cpf), email: form.email.trim().toLowerCase(), senha: form.senha });
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Não foi possível salvar', e.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Tela voltar titulo={id ? 'Editar paciente' : 'Novo paciente'}>
      {carregando ? (
        <Carregando />
      ) : (
        <>
          <Campo rotulo="Nome completo" value={form.nome} onChangeText={(t) => mudar('nome', limparNome(t))} autoCapitalize="words" maxLength={100} />
          <Campo rotulo="CPF" value={form.cpf} onChangeText={(t) => mudar('cpf', mascaraCpf(t))} keyboardType="number-pad" editable={!id} maxLength={14} placeholder="000.000.000-00" />
          <Campo rotulo="Data de nascimento" value={form.nascimento} onChangeText={(t) => mudar('nascimento', mascaraData(t))} keyboardType="number-pad" placeholder="dd/mm/aaaa" maxLength={10} />
          <Campo rotulo="E-mail" value={form.email} onChangeText={(t) => mudar('email', t.replace(/\s/g, ''))} keyboardType="email-address" autoCapitalize="none" editable={!id} maxLength={120} />
          <Campo rotulo="Telefone / WhatsApp" value={form.telefone} onChangeText={(t) => mudar('telefone', mascaraTelefone(t))} keyboardType="phone-pad" maxLength={15} />
          <Endereco valores={form} aoMudar={mudar} />
          {!id ? <Campo rotulo="Senha inicial (8+ caracteres, com letras e números)" value={form.senha} onChangeText={(t) => mudar('senha', t)} secureTextEntry maxLength={72} /> : null}
          {erro ? <Text style={{ color: cores.erro.texto, fontSize: 13 }}>{erro}</Text> : null}
          <Botao rotulo={id ? 'Salvar alterações' : 'Cadastrar paciente'} onPress={salvar} carregando={salvando} />
        </>
      )}
    </Tela>
  );
}
