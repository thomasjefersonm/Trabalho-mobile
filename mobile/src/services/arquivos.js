// Seleção de arquivos e fotos (permissões por módulo, como nas aulas).
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

export const ehImagem = (doc) => String(doc?.tipo_arquivo || '').startsWith('image/');

export const LIMITE_BYTES = 5 * 1024 * 1024; // o backend aceita até 5 MB

// Converte o arquivo local em base64 usando fetch + FileReader (sem biblioteca extra)
async function lerBase64(uri) {
  const resposta = await fetch(uri);
  const blob = await resposta.blob();
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result).split(',')[1]);
    leitor.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    leitor.readAsDataURL(blob);
  });
}

function validarTamanho(tamanho) {
  if (tamanho && tamanho > LIMITE_BYTES) {
    throw new Error('O arquivo passa de 5 MB. Escolha um arquivo menor.');
  }
}

/** PDF ou imagem do armazenamento do aparelho. Devolve null se o usuário cancelar. */
export async function escolherArquivo() {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: true });
  if (r.canceled) return null;
  const a = r.assets[0];
  validarTamanho(a.size);
  return {
    nome_arquivo: a.name,
    tipo_arquivo: a.mimeType || 'application/octet-stream',
    tamanho_bytes: a.size || 0,
    conteudo_base64: await lerBase64(a.uri),
  };
}

/** Foto da galeria ou da câmera, com pedido de permissão. */
export async function escolherFoto(origem) {
  const permissao =
    origem === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permissao.granted) {
    throw new Error(origem === 'camera' ? 'Precisamos da permissão da câmera para fotografar.' : 'Precisamos da permissão da galeria para escolher a foto.');
  }
  const opcoes = { mediaTypes: ['images'], quality: 0.5, base64: true };
  const r = origem === 'camera' ? await ImagePicker.launchCameraAsync(opcoes) : await ImagePicker.launchImageLibraryAsync(opcoes);
  if (r.canceled) return null;
  const a = r.assets[0];
  const tipo = a.mimeType || 'image/jpeg';
  const bytes = a.fileSize || Math.round((a.base64.length * 3) / 4);
  validarTamanho(bytes);
  return {
    nome_arquivo: a.fileName || `foto-${Date.now()}.jpg`,
    tipo_arquivo: tipo,
    tamanho_bytes: bytes,
    conteudo_base64: a.base64,
    // para foto de perfil o sistema web guarda a imagem completa (data URL)
    dataUrl: `data:${tipo};base64,${a.base64}`,
  };
}

// Grava o base64 num arquivo temporário (API File/Paths do expo-file-system).
async function gravarTemporario(nome, base64) {
  const { File, Paths } = await import('expo-file-system');
  const limpo = String(nome || 'documento').replace(/[^\w.\-]+/g, '_');
  const arquivo = new File(Paths.cache, `${Date.now()}-${limpo}`);
  arquivo.create({ overwrite: true });
  arquivo.write(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
  return arquivo.uri;
}

/**
 * Baixa o documento do servidor (`conteudo_base64`) e abre o menu de compartilhar do celular,
 * de onde o usuário pode visualizar, salvar ou enviar o arquivo.
 */
export async function abrirDocumento(doc) {
  if (!doc?.conteudo_base64) throw new Error('Este documento não tem conteúdo para abrir.');
  const Compartilhar = await import('expo-sharing');
  if (!(await Compartilhar.isAvailableAsync())) throw new Error('Este aparelho não permite abrir arquivos por aqui.');
  const uri = await gravarTemporario(doc.nome_arquivo, doc.conteudo_base64);
  await Compartilhar.shareAsync(uri, { mimeType: doc.tipo_arquivo, dialogTitle: doc.nome_arquivo });
}
