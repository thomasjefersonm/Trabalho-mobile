import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';

import { cores } from '@/theme';

type Icone = ComponentProps<typeof Ionicons>['name'];

const ABAS: { nome: string; titulo: string; icone: Icone }[] = [
  { nome: 'inicio', titulo: 'Início', icone: 'home-outline' },
  { nome: 'agendar', titulo: 'Agendar', icone: 'calendar-outline' },
  { nome: 'documentos', titulo: 'Documentos', icone: 'folder-outline' },
  { nome: 'financeiro', titulo: 'Financeiro', icone: 'card-outline' },
  { nome: 'perfil', titulo: 'Perfil', icone: 'person-outline' },
];

export default function LayoutPaciente() {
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
    </Tabs>
  );
}
