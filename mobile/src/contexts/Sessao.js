import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { registrarExpiracao } from '../services/api';
import * as auth from '../services/auth';

const Contexto = createContext(null);

export function ProvedorSessao({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [restaurando, setRestaurando] = useState(true);

  // Ao abrir o app, recupera a sessão salva no AsyncStorage
  useEffect(() => {
    auth
      .restaurar()
      .then(setUsuario)
      .catch(() => setUsuario(null))
      .finally(() => setRestaurando(false));
  }, []);

  // Token vencido (401) em qualquer tela → limpa a sessão e volta ao login
  useEffect(() => {
    registrarExpiracao(() => {
      auth.sair().finally(() => setUsuario(null));
    });
    return () => registrarExpiracao(null);
  }, []);

  const valor = useMemo(
    () => ({
      usuario,
      restaurando,
      async entrar(email, senha, perfil) {
        const u = await auth.entrar(email, senha, perfil);
        setUsuario(u);
        return u;
      },
      async cadastrar(form, perfil = 'paciente') {
        const u = await auth.cadastrar(form, perfil);
        setUsuario(u);
        return u;
      },
      atualizarNome(nome) {
        setUsuario((atual) => (atual ? { ...atual, nome } : atual));
      },
      async sair() {
        await auth.sair();
        setUsuario(null);
      },
    }),
    [usuario, restaurando],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSessao() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useSessao precisa estar dentro de <ProvedorSessao>');
  return ctx;
}
