import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { ProvedorSessao } from '@/contexts/Sessao';

export default function LayoutRaiz() {
  return (
    <ProvedorSessao>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </ProvedorSessao>
  );
}
