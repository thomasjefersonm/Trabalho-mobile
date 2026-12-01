import { PerfilConta } from '../../components';
import { useSessao } from '../../contexts/Sessao';
import * as prof from '../../services/profissional';

export default function PerfilProfissional() {
  const { usuario } = useSessao();
  return (
    <PerfilConta
      perfil="profissional"
      titulo="Meu perfil"
      api={{
        carregar: () => prof.meuPerfil(usuario.id),
        desbloquear: (senha) => prof.desbloquearPerfil(usuario.id, senha),
        salvar: (corpo) => prof.atualizarPerfil(usuario.id, corpo),
        revelarCpf: (senha) => prof.revelarCpf(usuario.id, senha),
        excluir: (motivo, senha) => prof.excluirConta(usuario.id, motivo, senha),
      }}
    />
  );
}
