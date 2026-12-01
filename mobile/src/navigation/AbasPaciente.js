import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import Agendar from '../screens/paciente/Agendar';
import Documentos from '../screens/paciente/Documentos';
import Financeiro from '../screens/paciente/Financeiro';
import Inicio from '../screens/paciente/Inicio';
import Perfil from '../screens/paciente/Perfil';
import { cores } from '../theme';

const Abas = createBottomTabNavigator();

const TELAS = [
  { nome: 'Inicio', titulo: 'Início', icone: 'home-outline', componente: Inicio },
  { nome: 'Agendar', titulo: 'Agendar', icone: 'calendar-outline', componente: Agendar },
  { nome: 'Documentos', titulo: 'Documentos', icone: 'folder-outline', componente: Documentos },
  { nome: 'Financeiro', titulo: 'Financeiro', icone: 'card-outline', componente: Financeiro },
  { nome: 'Perfil', titulo: 'Perfil', icone: 'person-outline', componente: Perfil },
];

export default function AbasPaciente() {
  return (
    <Abas.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.marca.primaria,
        tabBarInactiveTintColor: cores.texto.desabilitado,
      }}
    >
      {TELAS.map((t) => (
        <Abas.Screen
          key={t.nome}
          name={t.nome}
          component={t.componente}
          options={{ title: t.titulo, tabBarIcon: ({ color, size }) => <Ionicons name={t.icone} color={color} size={size} /> }}
        />
      ))}
    </Abas.Navigator>
  );
}
