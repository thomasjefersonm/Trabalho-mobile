import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useEffect, useState } from 'react';

import { listarSolicitacoes } from '../services/profissional';

import Agenda from '../screens/profissional/Agenda';
import Financeiro from '../screens/profissional/Financeiro';
import Pacientes from '../screens/profissional/Pacientes';
import Painel from '../screens/profissional/Painel';
import Solicitacoes from '../screens/profissional/Solicitacoes';
import { cores } from '../theme';

const Abas = createBottomTabNavigator();

const TELAS = [
  { nome: 'Painel', titulo: 'Painel', icone: 'grid-outline', componente: Painel },
  { nome: 'Agenda', titulo: 'Agenda', icone: 'calendar-outline', componente: Agenda },
  { nome: 'Solicitacoes', titulo: 'Solicitações', icone: 'clipboard-outline', componente: Solicitacoes },
  { nome: 'Pacientes', titulo: 'Pacientes', icone: 'people-outline', componente: Pacientes },
  { nome: 'Financeiro', titulo: 'Financeiro', icone: 'card-outline', componente: Financeiro },
];

export default function AbasProfissional() {
  // Selo vermelho na aba Solicitações com o número de pedidos aguardando (atualiza a cada minuto)
  const [pendentes, setPendentes] = useState(0);
  useEffect(() => {
    let ativo = true;
    const buscar = () => listarSolicitacoes().then((l) => ativo && setPendentes(l.length)).catch(() => {});
    buscar();
    const relogio = setInterval(buscar, 60000);
    return () => {
      ativo = false;
      clearInterval(relogio);
    };
  }, []);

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
          options={{ title: t.titulo, tabBarBadge: t.nome === 'Solicitacoes' && pendentes > 0 ? pendentes : undefined, tabBarIcon: ({ color, size }) => <Ionicons name={t.icone} color={color} size={size} /> }}
        />
      ))}
    </Abas.Navigator>
  );
}
