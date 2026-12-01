import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { Carregando } from '../components';
import { useSessao } from '../contexts/Sessao';
import Cadastro from '../screens/Cadastro';
import Login from '../screens/Login';
import RecuperarSenha from '../screens/RecuperarSenha';
import Contatos from '../screens/paciente/Contatos';
import DadosPessoais from '../screens/paciente/DadosPessoais';
import DetalheConsultaPaciente from '../screens/paciente/DetalheConsultaPaciente';
import HistoricoPaciente from '../screens/paciente/Historico';
import Termos from '../screens/paciente/Termos';
import Copiloto from '../screens/profissional/Copiloto';
import DetalheConsulta from '../screens/profissional/DetalheConsulta';
import FichaPaciente from '../screens/profissional/FichaPaciente';
import HistoricoAtendimentos from '../screens/profissional/HistoricoAtendimentos';
import GerenciarAgenda from '../screens/profissional/GerenciarAgenda';
import NovaConsulta from '../screens/profissional/NovaConsulta';
import PacienteForm from '../screens/profissional/PacienteForm';
import PlanoPaciente from '../screens/profissional/PlanoPaciente';
import PerfilProfissional from '../screens/profissional/PerfilProfissional';
import RegistrarSessao from '../screens/profissional/RegistrarSessao';
import Relatorios from '../screens/profissional/Relatorios';

import AbasPaciente from './AbasPaciente';
import AbasProfissional from './AbasProfissional';

const Stack = createNativeStackNavigator();

/**
 * Navegação principal (React Navigation).
 * Sem sessão: Login / Cadastro / Recuperar senha.
 * Com sessão: abas do paciente ou da profissional + telas empilhadas de cada área.
 */
export default function Navegacao() {
  const { usuario, restaurando } = useSessao();

  if (restaurando) return <Carregando />;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!usuario ? (
        <>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Cadastro" component={Cadastro} />
          <Stack.Screen name="RecuperarSenha" component={RecuperarSenha} />
        </>
      ) : usuario.perfil === 'paciente' ? (
        <>
          <Stack.Screen name="AbasPaciente" component={AbasPaciente} />
          <Stack.Screen name="DadosPessoais" component={DadosPessoais} />
          <Stack.Screen name="DetalheConsultaPaciente" component={DetalheConsultaPaciente} />
          <Stack.Screen name="HistoricoPaciente" component={HistoricoPaciente} />
          <Stack.Screen name="Contatos" component={Contatos} />
          <Stack.Screen name="Termos" component={Termos} />
        </>
      ) : (
        <>
          <Stack.Screen name="AbasProfissional" component={AbasProfissional} />
          <Stack.Screen name="Copiloto" component={Copiloto} />
          <Stack.Screen name="PlanoPaciente" component={PlanoPaciente} />
          <Stack.Screen name="FichaPaciente" component={FichaPaciente} />
          <Stack.Screen name="PacienteForm" component={PacienteForm} />
          <Stack.Screen name="DetalheConsulta" component={DetalheConsulta} />
          <Stack.Screen name="NovaConsulta" component={NovaConsulta} />
          <Stack.Screen name="RegistrarSessao" component={RegistrarSessao} />
          <Stack.Screen name="GerenciarAgenda" component={GerenciarAgenda} />
          <Stack.Screen name="Relatorios" component={Relatorios} />
          <Stack.Screen name="HistoricoAtendimentos" component={HistoricoAtendimentos} />
          <Stack.Screen name="PerfilProfissional" component={PerfilProfissional} />
        </>
      )}
    </Stack.Navigator>
  );
}
