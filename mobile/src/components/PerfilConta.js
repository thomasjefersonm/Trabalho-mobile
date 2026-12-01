import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';

import { useSessao } from '../contexts/Sessao';
import { escolherFoto } from '../services/arquivos';
import { cores, espaco, texto } from '../theme';
import { dataBR, iniciais, mascaraCep, mascaraCpf, mascaraTelefone } from '../utils/formatar';
import { limparNome, validarEmail, validarEndereco, validarNome, validarSenha, validarTelefone } from '../utils/validar';

import { Botao } from './Botao';
import { Campo } from './Campo';
import { Carregando, ErroCarregar } from './Estados';
import { Endereco } from './Endereco';
import { Opcoes } from './Opcoes';
import { Tela } from './Tela';

const MOTIVOS = ['Não preciso mais do serviço', 'Mudei de cidade', 'Prefiro outro atendimento', 'Outro motivo'];

/**
 * Perfil protegido (paciente e profissional) — mesmo fluxo do sistema web:
 *  - os dados completos ficam ocultos até confirmar a senha em "Editar perfil" (autorização de 10 minutos);
 *  - o CPF completo exige a senha de novo;
 *  - excluir a conta exige motivo e senha.
 * `api` traz as funções do tipo de conta: { carregar, desbloquear, salvar, revelarCpf, excluir }.
 */
export function PerfilConta({ perfil, api, titulo }) {
  const { atualizarNome, sair } = useSessao();
  const [dados, setDados] = useState(null); // visão protegida
  const [erro, setErro] = useState(null);
  const [form, setForm] = useState(null); // preenchido só depois de desbloquear
  const [token, setToken] = useState(null);
  const [foto, setFoto] = useState(null);
  const [pedindo, setPedindo] = useState(null); // 'editar' | 'cpf' | 'excluir'
  const [senha, setSenha] = useState('');
  const [verificando, setVerificando] = useState(false);
  const [cpf, setCpf] = useState(null);
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    setErro(null);
    try {
      const eu = await api.carregar();
      setDados(eu);
      setFoto(eu.foto_base64 || null);
    } catch (e) {
      setErro(e.message);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const mudar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const fecharSenha = () => {
    setPedindo(null);
    setSenha('');
  };

  function bloquearDeNovo() {
    setForm(null);
    setToken(null);
    setSenhaAtual('');
    setNovaSenha('');
    setConfirmar('');
    carregar();
  }

  async function confirmarSenha() {
    if (!senha) return Alert.alert('Atenção', 'Digite sua senha.');
    setVerificando(true);
    try {
      if (pedindo === 'editar') {
        const r = await api.desbloquear(senha);
        const { token_edicao, ...resto } = r;
        setToken(token_edicao);
        setForm({ ...resto, email_original: resto.email, telefone: mascaraTelefone(resto.telefone || ''), cep: mascaraCep(resto.cep || '') });
        setFoto(resto.foto_base64 || null);
      } else if (pedindo === 'cpf') {
        const r = await api.revelarCpf(senha);
        setCpf(r.cpf);
        setTimeout(() => setCpf(null), 30000); // some de novo em 30 s, como no sistema web
      } else if (pedindo === 'excluir') {
        await api.excluir(motivo, senha);
        await sair();
        return;
      }
      fecharSenha();
    } catch (e) {
      Alert.alert(pedindo === 'excluir' ? 'Não foi possível excluir' : 'Senha incorreta', e.message);
    } finally {
      setVerificando(false);
    }
  }

  async function trocarFoto(origem) {
    try {
      const arq = await escolherFoto(origem);
      if (!arq) return;
      if (!/^image\/(jpeg|png|webp)$/.test(arq.tipo_arquivo)) return Alert.alert('Foto', 'A foto deve ser JPG, PNG ou WEBP.');
      if (arq.tamanho_bytes > 2 * 1024 * 1024) return Alert.alert('Foto', 'A foto deve ter no máximo 2 MB.');
      setFoto(arq.dataUrl);
    } catch (e) {
      Alert.alert('Foto', e.message);
    }
  }

  function escolherOrigem() {
    Alert.alert('Foto de perfil', 'De onde vem a foto?', [
      { text: 'Galeria', onPress: () => trocarFoto('galeria') },
      { text: 'Câmera', onPress: () => trocarFoto('camera') },
      ...(foto ? [{ text: 'Remover foto', onPress: () => setFoto(null) }] : []),
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

  async function salvar() {
    const trocaEmail = perfil === 'profissional' && form.email && dados && form.email.trim().toLowerCase() !== String(form.email_original || '').toLowerCase();
    const problema =
      validarNome(form.nome) ||
      (perfil === 'profissional' ? validarEmail(form.email) : null) ||
      validarTelefone(form.telefone) ||
      validarEndereco(form) ||
      (novaSenha || confirmar ? validarSenha(novaSenha) || (novaSenha !== confirmar ? 'As senhas não conferem.' : null) || (!senhaAtual ? 'Informe a senha atual para trocar a senha.' : null) : null) ||
      (trocaEmail && !senhaAtual ? 'Para trocar o e-mail, informe a senha atual.' : null);
    if (problema) return Alert.alert('Confira os dados', problema);

    const corpo = {
      nome: form.nome.replace(/\s+/g, ' ').trim(),
      telefone: String(form.telefone).replace(/\D/g, ''),
      cep: String(form.cep || '').replace(/\D/g, ''),
      logradouro: form.logradouro || '',
      numero: form.numero || '',
      bairro: form.bairro || '',
      complemento: form.complemento || '',
      cidade: form.cidade || '',
      estado: String(form.estado || '').toUpperCase(),
      foto_base64: foto,
      token_edicao: token,
    };
    if (perfil === 'profissional') corpo.email = form.email.trim().toLowerCase();
    if (novaSenha) {
      if (perfil === 'paciente') Object.assign(corpo, { novaSenha, senhaAtual });
      else Object.assign(corpo, { nova_senha: novaSenha, senha_atual: senhaAtual });
    } else if (trocaEmail) corpo.senha_atual = senhaAtual;

    setSalvando(true);
    try {
      await api.salvar(corpo);
      atualizarNome(corpo.nome);
      Alert.alert('Salvo', 'Seus dados foram atualizados.');
      bloquearDeNovo();
    } catch (e) {
      Alert.alert('Não foi possível salvar', e.message);
      if (/expirou|Editar Perfil/i.test(e.message)) bloquearDeNovo();
    } finally {
      setSalvando(false);
    }
  }

  if (erro) {
    return (
      <Tela voltar titulo={titulo}>
        <ErroCarregar mensagem={erro} aoTentar={carregar} />
      </Tela>
    );
  }
  if (!dados) {
    return (
      <Tela voltar titulo={titulo}>
        <Carregando />
      </Tela>
    );
  }

  const nome = form?.nome || dados.nome;
  const cabecalho = (
    <View style={styles.fotoArea}>
      {foto ? (
        <Image source={{ uri: foto }} style={styles.foto} />
      ) : (
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>{iniciais(nome)}</Text>
        </View>
      )}
      {form ? <Botao rotulo="Alterar foto" variante="texto" onPress={escolherOrigem} /> : null}
    </View>
  );

  const formularioSenha = pedindo ? (
    <View style={{ gap: 10 }}>
      {pedindo === 'excluir' ? (
        <>
          <Text style={texto.legenda}>Motivo da exclusão</Text>
          <Opcoes opcoes={MOTIVOS} valor={motivo} aoMudar={setMotivo} colunas={2} />
        </>
      ) : null}
      <Campo rotulo={pedindo === 'excluir' ? 'Confirme sua senha para excluir a conta' : 'Confirme sua senha'} value={senha} onChangeText={setSenha} secureTextEntry maxLength={72} />
      <Botao rotulo={pedindo === 'editar' ? 'Liberar edição' : pedindo === 'cpf' ? 'Mostrar CPF' : 'Excluir definitivamente'} variante={pedindo === 'excluir' ? 'perigo' : 'primario'} onPress={confirmarSenha} carregando={verificando} />
      <Botao rotulo="Cancelar" variante="texto" onPress={fecharSenha} />
    </View>
  ) : null;

  return (
    <Tela voltar titulo={titulo} subtitulo="Por segurança, seus dados completos ficam ocultos até você confirmar a senha.">
      {cabecalho}

      {!form ? (
        <>
          <Campo rotulo="Nome" value={dados.nome || ''} editable={false} />
          <Campo rotulo="E-mail" value={dados.email_mascarado || ''} editable={false} />
          <Campo rotulo="Telefone / WhatsApp" value={dados.telefone_mascarado || ''} editable={false} />
          <Campo rotulo="CPF" value={cpf ? mascaraCpf(cpf) : dados.cpf_mascarado || '•••.•••.•••-••'} editable={false} />
          {pedindo === 'editar' || pedindo === 'cpf' ? formularioSenha : null}
          {!pedindo ? (
            <>
              <Botao rotulo="Editar perfil" onPress={() => setPedindo('editar')} />
              {!cpf ? <Botao rotulo="Ver CPF completo" variante="secundario" onPress={() => setPedindo('cpf')} /> : null}
            </>
          ) : null}
        </>
      ) : (
        <>
          <Campo rotulo="Nome completo" value={form.nome || ''} onChangeText={(t) => mudar('nome', limparNome(t))} autoCapitalize="words" maxLength={100} />
          {perfil === 'profissional' ? (
            <Campo rotulo="E-mail (é o seu login)" value={form.email || ''} onChangeText={(t) => mudar('email', t.replace(/\s/g, ''))} keyboardType="email-address" autoCapitalize="none" maxLength={120} />
          ) : (
            <Campo rotulo="E-mail" value={form.email || ''} editable={false} />
          )}
          <Campo rotulo="CPF" value={dados.cpf_mascarado || ''} editable={false} />
          {form.nascimento ? <Campo rotulo="Data de nascimento" value={dataBR(form.nascimento)} editable={false} /> : null}
          <Campo rotulo="Telefone / WhatsApp" value={form.telefone} onChangeText={(t) => mudar('telefone', mascaraTelefone(t))} keyboardType="phone-pad" maxLength={15} />
          <Endereco valores={form} aoMudar={mudar} />
          <Text style={texto.subtitulo}>Trocar senha (opcional)</Text>
          <Campo rotulo="Senha atual" value={senhaAtual} onChangeText={setSenhaAtual} secureTextEntry maxLength={72} />
          <Campo rotulo="Nova senha (8+ caracteres, com letras e números)" value={novaSenha} onChangeText={setNovaSenha} secureTextEntry maxLength={72} />
          <Campo rotulo="Confirmar nova senha" value={confirmar} onChangeText={setConfirmar} secureTextEntry maxLength={72} />
          <Botao rotulo="Salvar alterações" onPress={salvar} carregando={salvando} />
          <Botao rotulo="Cancelar edição" variante="texto" onPress={bloquearDeNovo} />
          {perfil === 'paciente' ? <Text style={[texto.legenda, { textAlign: 'center' }]}>E-mail, CPF e nascimento só podem ser alterados pela clínica.</Text> : null}
        </>
      )}

      {!form ? (
        <>
          {pedindo === 'excluir' ? formularioSenha : <Botao rotulo="Excluir minha conta" variante="perigo" onPress={() => setPedindo('excluir')} />}
        </>
      ) : null}
    </Tela>
  );
}

const styles = StyleSheet.create({
  fotoArea: { alignItems: 'center', gap: 4 },
  foto: { width: 96, height: 96, borderRadius: 48 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: cores.marca.primaria, alignItems: 'center', justifyContent: 'center', marginBottom: espaco.xs },
  avatarTexto: { fontSize: 30, fontWeight: '700', color: cores.texto.inverso },
});
