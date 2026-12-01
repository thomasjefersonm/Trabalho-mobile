import { PerfilConta } from '../../components';
import * as paciente from '../../services/paciente';

export default function DadosPessoais() {
  return (
    <PerfilConta
      perfil="paciente"
      titulo="Dados pessoais"
      api={{
        carregar: paciente.meuPerfil,
        desbloquear: paciente.desbloquearPerfil,
        salvar: paciente.atualizarPerfil,
        revelarCpf: paciente.revelarCpf,
        excluir: paciente.excluirConta,
      }}
    />
  );
}
