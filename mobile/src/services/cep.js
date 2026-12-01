// Integração com API de terceiros: ViaCEP preenche o endereço a partir do CEP.
export async function buscarCep(cep) {
  const numeros = String(cep).replace(/\D/g, '');
  if (numeros.length !== 8) return null;
  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${numeros}/json/`);
    const dados = await resposta.json();
    if (dados.erro) return null;
    return { logradouro: dados.logradouro, bairro: dados.bairro, cidade: dados.localidade, estado: dados.uf };
  } catch {
    return null;
  }
}
