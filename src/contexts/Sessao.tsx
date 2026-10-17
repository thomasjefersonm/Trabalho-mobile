import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import * as auth from '@/services/auth';
import type { Perfil, Usuario } from '@/types';

interface Sessao {
  usuario: Usuario | null;
  entrar: (email: string, senha: string, perfil: Perfil) => Promise<Usuario>;
  sair: () => Promise<void>;
}

const Contexto = createContext<Sessao | null>(null);

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const valor = useMemo<Sessao>(
    () => ({
      usuario,
      async entrar(email, senha, perfil) {
        const u = await auth.entrar(email, senha, perfil);
        setUsuario(u);
        return u;
      },
      async sair() {
        await auth.sair();
        setUsuario(null);
      },
    }),
    [usuario],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSessao() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useSessao precisa estar dentro de <ProvedorSessao>');
  return ctx;
}
