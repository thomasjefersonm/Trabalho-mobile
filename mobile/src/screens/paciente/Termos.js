import { Text } from 'react-native';

import { Cartao, Tela } from '../../components';
import { texto } from '../../theme';

export default function Termos() {
  return (
    <Tela voltar titulo="Termos e privacidade">
      <Cartao>
        <Text style={texto.subtitulo}>Uso dos seus dados</Text>
        <Text style={texto.corpo}>
          Os dados informados neste aplicativo (cadastro, consultas, exames e pagamentos) são usados somente para o atendimento na clínica Luana Damazio — Fisioterapia e Pilates.
        </Text>
        <Text style={texto.subtitulo}>Segurança</Text>
        <Text style={texto.corpo}>
          O acesso é protegido por login e senha, e as comunicações com o servidor usam token de acesso. Documentos enviados ficam disponíveis apenas para você e para a profissional responsável.
        </Text>
        <Text style={texto.subtitulo}>Seus direitos (LGPD)</Text>
        <Text style={texto.corpo}>
          Você pode atualizar seus dados, excluir documentos e solicitar a exclusão da conta a qualquer momento em Perfil → Dados pessoais.
        </Text>
        <Text style={texto.subtitulo}>Atendimento</Text>
        <Text style={texto.corpo}>
          Os agendamentos passam pela validação da profissional. Consultas confirmadas só podem ser alteradas em contato direto com a clínica.
        </Text>
      </Cartao>
    </Tela>
  );
}
