import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';

/**
 * Carrega dados da API sempre que a tela ganha foco (e quando `deps` mudam).
 * Devolve { dados, carregando, erro, atualizando, recarregar, tentarDeNovo, definirDados }.
 * Segue o padrão da aula: async + try/catch/finally + ActivityIndicator.
 */
export function useCarregar(buscar, padrao = null, deps = []) {
  const [dados, setDados] = useState(padrao);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(null);

  // sempre usa a versão mais recente da função de busca
  const buscarRef = useRef(buscar);
  buscarRef.current = buscar;

  const carregar = useCallback(async (puxou = false) => {
    if (puxou) setAtualizando(true);
    else setCarregando(true);
    setErro(null);
    try {
      setDados(await buscarRef.current());
    } catch (e) {
      setErro(e.message || 'Não foi possível carregar.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [carregar, ...deps]),
  );

  return { dados, carregando, erro, atualizando, recarregar: () => carregar(true), tentarDeNovo: () => carregar(false), definirDados: setDados };
}
