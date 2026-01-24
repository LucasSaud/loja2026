/**
 * Ponto de entrada principal para modulo NFe
 *
 * IMPORTANTE: Este arquivo exporta APENAS tipos e constantes
 * que sao seguros para uso em Client Components.
 *
 * Para servicos (que usam nfewizard-io), importe diretamente
 * de './config.js' ou './service.js' APENAS em Server Actions
 * ou arquivos com 'use server'.
 */

// Tipos
export type {
  NFeWizardConfig,
  NFeEmissionData,
  LayoutNFe,
  InfNFe,
  Ide,
  Emit,
  EnderEmit,
  Dest,
  EnderDest,
  DetProd,
  Prod,
  Imposto,
  ICMS,
  ICMS00,
  ICMS40,
  IPI,
  PIS,
  PISAliq,
  PISNT,
  COFINS,
  COFINSAliq,
  COFINSNT,
  II,
  ISSQN,
  Total,
  ICMSTot,
  Transp,
  Transporta,
  RetTransp,
  VeicTransp,
  Vol,
  Pag,
  DetPag,
  Card,
  InfAdic,
  InfNFeSupl,
  NFePDVConfig,
  ProdutoFiscal,
  ClienteFiscal,
  PagamentoFiscal,
  EmissaoNFEDTO,
  NFeEmissionResult,
  NFeConsultaResult,
  NFeStatusResult,
} from './types';

// Constantes
export {
  CODIGOS_PAGAMENTO,
  MODALIDADE_FRETE,
  TIPOS_AMBIENTE,
  TIPOS_DOCUMENTO,
} from './types';

// NOTA: NFeConfigService e nfeConfigService NAO sao exportados aqui
// pois dependem de nfewizard-io (Node.js only).
// Para usar esses servicos, importe diretamente em Server Actions:
//   import { nfeConfigService } from '@/lib/nfe/config';
//   import { nfeEmissionService } from '@/lib/nfe/service';
