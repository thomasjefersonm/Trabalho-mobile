import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { cores } from '@/theme';

type Icone = ComponentProps<typeof Ionicons>['name'];

const ABAS: { nome: string; titulo: string; icone: Icone }[] = [
  { nome: 'painel', titulo: 'Painel', icone: 'grid-outline' },
  { nome: 'agenda', titulo: 'Agenda', icone: 'calendar-outline' },
  { nome: 'solicitacoes', titulo: 'Solicitações', icone: 'clipboard-outline' },
  { nome: 'pacientes', titulo: 'Pacientes', icone: 'people-outline' },
  { nome: 'financeiro', titulo: 'Financeiro', icone: 'card-outline' },
];

export default function LayoutProfissional() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cores.marca.primaria,
        tabBarInactiveTintColor: cores.texto.desabilitado,
      }}
    >
      {ABAS.map((a) => (
        <Tabs.Screen
          key={a.nome}
          name={a.nome}
          options={{ title: a.titulo, tabBarIcon: ({ color, size }) => <Ionicons name={a.icone} color={color as string} size={size} /> }}
        />
      ))}
      {/* Telas acessadas por navegação, fora da barra de abas */}
      <Tabs.Screen name="copiloto" options={{ href: null }} />
      <Tabs.Screen name="paciente/[id]" options={{ href: null }} />
    </Tabs>
  );
}
