import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ProvedorSessao } from './src/contexts/Sessao';
import Navegacao from './src/navigation';

export default function App() {
  return (
    <SafeAreaProvider>
      <ProvedorSessao>
        <NavigationContainer>
          <Navegacao />
          <StatusBar style="dark" />
        </NavigationContainer>
      </ProvedorSessao>
    </SafeAreaProvider>
  );
}
