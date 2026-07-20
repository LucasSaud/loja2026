import type { PixKeyType } from '@/lib/types';

/**
 * Normaliza o valor da chave PIX conforme o tipo, para o formato aceito
 * pelos bancos no BR Code:
 * - cpf/cnpj: apenas dígitos
 * - telefone: +55DDDNÚMERO (E.164)
 * - email: minúsculas e sem espaços
 * - aleatoria: inalterada (apenas trim)
 */
export function normalizePixKey(type: PixKeyType, value: string): string {
  const v = (value || '').trim();

  switch (type) {
    case 'cpf':
    case 'cnpj':
      return v.replace(/\D/g, '');

    case 'telefone': {
      const digits = v.replace(/\D/g, '');
      // Garante o código do país (55) e o prefixo "+"
      const withCountry = digits.startsWith('55') ? digits : `55${digits}`;
      return `+${withCountry}`;
    }

    case 'email':
      return v.toLowerCase();

    case 'aleatoria':
    default:
      return v;
  }
}

/**
 * Valida o valor da chave contra o tipo selecionado (após normalização).
 * Retorna a mensagem de erro, ou `null` se a chave é válida.
 */
export function validatePixKey(type: PixKeyType, value: string): string | null {
  const normalized = normalizePixKey(type, value);

  switch (type) {
    case 'cpf':
      return /^\d{11}$/.test(normalized) ? null : 'CPF deve ter 11 dígitos.';

    case 'cnpj':
      return /^\d{14}$/.test(normalized) ? null : 'CNPJ deve ter 14 dígitos.';

    case 'telefone':
      return /^\+55\d{10,11}$/.test(normalized)
        ? null
        : 'Telefone deve conter DDD + número (ex.: 11999998888).';

    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) ? null : 'E-mail inválido.';

    case 'aleatoria':
      return /^[0-9a-fA-F-]{32,36}$/.test(normalized)
        ? null
        : 'Chave aleatória inválida (32 a 36 caracteres).';

    default:
      return 'Tipo de chave PIX inválido.';
  }
}
