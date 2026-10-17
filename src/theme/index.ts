// Identidade visual Luana Damazio — mesmos tokens do protótipo no Figma.
export const cores = {
  marca: {
    primaria: '#046C4E',
    escura: '#065F46',
    destaque: '#10B981',
    vibrante: '#00BF63',
    suave: '#D1FAE5',
    fundoSuave: '#ECFDF5',
  },
  texto: {
    principal: '#1F2937',
    secundario: '#4B5563',
    suave: '#6B7280',
    desabilitado: '#9CA3AF',
    inverso: '#FFFFFF',
  },
  borda: '#E5E7EB',
  fundo: { app: '#F9FAFB', card: '#FFFFFF' },
  alerta: { fundo: '#FEF3C7', texto: '#92400E' },
  erro: { fundo: '#FEF2F2', texto: '#DC2626' },
} as const;

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const raio = { sm: 10, md: 14, lg: 16, xl: 20, pill: 999 } as const;

export const texto = {
  titulo: { fontSize: 22, fontWeight: '700' as const, color: cores.texto.principal },
  subtitulo: { fontSize: 16, fontWeight: '600' as const, color: cores.texto.principal },
  corpo: { fontSize: 14, color: cores.texto.secundario },
  legenda: { fontSize: 12, color: cores.texto.suave },
};
