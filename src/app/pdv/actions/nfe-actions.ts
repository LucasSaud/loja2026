'use server';

import { nfeConfigService } from '@/lib/nfe/config';
import { nfeEmissionService } from '@/lib/nfe/service';
import type {
  NFeEmissionResult,
  NFeConsultaResult,
  NFeStatusResult,
  NFePDVConfig
} from '@/lib/nfe';

export interface EmitirNFeDTO {
  itens: Array<{
    product: {
      id: string;
      name: string;
      sku: string;
      salePrice: number;
      category?: string;
      ncm?: string;
      cfop?: string;
      cst?: string;
    };
    quantity: number;
    unit: string;
    discount: number;
  }>;
  total: number;
  customer: {
    id: string;
    name: string;
    cpfCnpj?: string;
    email?: string;
    phone?: string;
    address?: string;
  } | null;
  paymentMethod: string;
}

/**
 * Emite NF-e a partir dos dados da venda
 */
export async function emitirNFe(dados: EmitirNFeDTO): Promise<NFeEmissionResult> {
  try {
    return await nfeEmissionService.emitirNFe(dados);
  } catch (error) {
    console.error('Erro ao emitir NF-e:', error);
    return {
      success: false,
      erros: [`Erro interno: ${error instanceof Error ? error.message : 'Erro desconhecido'}`],
    };
  }
}

/**
 * Consulta status de uma NF-e pela chave
 */
export async function consultarNFe(chave: string): Promise<NFeConsultaResult> {
  try {
    return await nfeEmissionService.consultarNFe(chave);
  } catch (error) {
    console.error('Erro ao consultar NF-e:', error);
    return {
      existe: false,
      autorizada: false,
      motivo: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
    };
  }
}

/**
 * Verifica status do serviço NFe
 */
export async function verificarStatusServico(): Promise<NFeStatusResult> {
  try {
    return await nfeEmissionService.verificarStatusServico();
  } catch (error) {
    console.error('Erro ao verificar status:', error);
    return {
      status: false,
      motivo: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
    };
  }
}

/**
 * Verifica se NFe está configurada
 */
export async function verificarConfiguracao(): Promise<{
  configurado: boolean;
  mensagem: string;
  config?: Partial<NFePDVConfig>;
}> {
  try {
    const configurado = nfeConfigService.isConfigurado();
    const config = nfeConfigService.getConfig();

    return {
      configurado,
      mensagem: configurado ? 'NFe configurado' : 'NFe não configurado',
      config: configurado && config ? {
        ambiente: config.ambiente,
        emitente: {
          razaoSocial: config.emitente.razaoSocial,
          nomeFantasia: config.emitente.nomeFantasia,
          cnpj: config.emitente.cnpj,
          inscricaoEstadual: config.emitente.inscricaoEstadual,
          regimetributario: config.emitente.regimetributario,
          endereco: config.emitente.endereco,
        },
        certificado: {
          caminhoArquivo: config.certificado.caminhoArquivo,
          senha: '***', // Não expor senha
        },
        diretorios: config.diretorios,
      } : undefined,
    };
  } catch (error) {
    console.error('Erro ao verificar configuração:', error);
    return {
      configurado: false,
      mensagem: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
    };
  }
}

/**
 * Configura NFe com os dados do emitente
 */
export async function configurarNFe(config: NFePDVConfig): Promise<{
  success: boolean;
  error?: string
}> {
  try {
    await nfeConfigService.configurar(config);
    return { success: true };
  } catch (error) {
    console.error('Erro ao configurar NFe:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Testa configuração NFe
 */
export async function testarConfiguracao(): Promise<{
  sucesso: boolean;
  mensagem: string;
  detalhes?: {
    status: any;
    ambiente: string;
    emitente: string;
  };
}> {
  try {
    const resultado = await nfeConfigService.testarConfiguracao();
    return {
      sucesso: resultado.sucesso,
      mensagem: resultado.mensagem,
      detalhes: resultado.detalhes,
    };
  } catch (error) {
    console.error('Erro ao testar configuração:', error);
    return {
      sucesso: false,
      mensagem: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
    };
  }
}

/**
 * Cancela NF-e
 */
export async function cancelarNFe(
  chave: string,
  justificativa: string
): Promise<NFeEmissionResult> {
  try {
    return await nfeEmissionService.cancelarNFe(chave, justificativa);
  } catch (error) {
    console.error('Erro ao cancelar NF-e:', error);
    return {
      success: false,
      erros: [`Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`],
    };
  }
}

/**
 * Carta de correção
 */
export async function corrigirNFe(
  chave: string,
  correcao: string
): Promise<NFeEmissionResult> {
  try {
    return await nfeEmissionService.corrigirNFe(chave, correcao);
  } catch (error) {
    console.error('Erro ao corrigir NF-e:', error);
    return {
      success: false,
      erros: [`Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`],
    };
  }
}

/**
 * Gera DANFE em PDF
 */
export async function gerarDANFE(chave: string): Promise<{
  success: boolean;
  caminho?: string;
  erro?: string;
}> {
  try {
    const caminho = await nfeEmissionService.gerarDANFE(chave);
    if (caminho) {
      return { success: true, caminho };
    }
    return { success: false, erro: 'Não foi possível gerar o DANFE' };
  } catch (error) {
    console.error('Erro ao gerar DANFE:', error);
    return {
      success: false,
      erro: error instanceof Error ? error.message : 'Erro desconhecido',
    };
  }
}

/**
 * Executa teste de integração completo
 */
export async function testeIntegracao(): Promise<{
  configuracao: { ok: boolean; mensagem: string };
  servico: { ok: boolean; mensagem: string };
  emissao: { ok: boolean; mensagem: string; dados?: any };
}> {
  try {
    return await nfeEmissionService.testeIntegracao();
  } catch (error) {
    console.error('Erro no teste de integração:', error);
    const erroMsg = error instanceof Error ? error.message : 'Erro desconhecido';
    return {
      configuracao: { ok: false, mensagem: erroMsg },
      servico: { ok: false, mensagem: erroMsg },
      emissao: { ok: false, mensagem: erroMsg },
    };
  }
}
