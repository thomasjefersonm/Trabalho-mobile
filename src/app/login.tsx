import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

import { Botao, Campo, Opcoes, Tela } from '@/components';
import { useSessao } from '@/contexts/Sessao';
import { modoDemo } from '@/services/api';
import { cores, espaco } from '@/theme';
import type { Perfil } from '@/types';

const PERFIS = ['paciente', 'profissional'] as const;

export default function Login() {
  const { entrar } = useSessao();
  const [perfil, setPerfil] = useState<Perfil>('paciente');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function aoEntrar() {
    setErro(null);
    if (!modoDemo && (!email || !senha)) {
      setErro('Informe e-mail e senha.');
      return;
    }
    setCarregando(true);
    try {
      await entrar(email, senha, perfil);
      router.replace(perfil === 'paciente' ? '/paciente/inicio' : '/profissional/painel');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível entrar.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Tela fundo={cores.fundo.card}>
        <View style={styles.topo}>
          <Image source={require('../../assets/icon.png')} style={styles.icone} accessibilityLabel="Ícone Luana Damazio" />
          <Text style={styles.marca}>Luana Damazio</Text>
          <Text style={styles.especialidade}>FISIOTERAPIA e PILATES</Text>
        </View>

        <View style={{ gap: 6 }}>
          <Text style={styles.ola}>Olá novamente!</Text>
          <Text style={styles.texto}>
            Entre na sua conta para acompanhar suas consultas, atendimentos e cuidar da sua saúde.
          </Text>
        </View>

        <Opcoes
          opcoes={PERFIS}
          valor={perfil}
          aoMudar={setPerfil}
          rotulo={(p) => (p === 'paciente' ? 'Sou paciente' : 'Sou a profissional')}
        />

        <Campo rotulo="E-mail" value={email} onChangeText={setEmail} placeholder="seu@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <Campo rotulo="Senha" value={senha} onChangeText={setSenha} placeholder="••••••••" secureTextEntry autoComplete="password" />

        {erro ? <Text style={styles.erro}>{erro}</Text> : null}

        <Botao rotulo="Entrar" onPress={aoEntrar} carregando={carregando} />
        {modoDemo ? <Text style={styles.demo}>Modo demonstração: toque em Entrar para ver o app.</Text> : null}
      </Tela>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: 'center', gap: 4, marginTop: espaco.xl, marginBottom: espaco.sm },
  icone: { width: 88, height: 88, borderRadius: 22, marginBottom: espaco.sm },
  marca: { fontSize: 26, fontStyle: 'italic', fontWeight: '600', color: cores.texto.principal },
  especialidade: { fontSize: 11, letterSpacing: 1.5, color: cores.texto.secundario },
  ola: { fontSize: 26, fontWeight: '700', color: cores.texto.principal },
  texto: { fontSize: 14, lineHeight: 21, color: cores.texto.suave },
  erro: { color: cores.erro.texto, fontSize: 13 },
  demo: { textAlign: 'center', fontSize: 12, color: cores.texto.suave },
});
