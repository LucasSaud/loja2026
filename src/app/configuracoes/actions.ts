'use server';

import { nfeConfigService } from '@/lib/nfe/config';
import type { NFePDVConfig } from '@/lib/nfe';

export async function getNFeConfig(): Promise<NFePDVConfig | null> {
  try {
    // Por enquanto retorna null, pois precisamos implementar persistência
    return null;
  } catch (error) {
    console.error('Erro ao buscar config NF-e:', error);
    return null;
  }
}

export async function saveNFeConfig(config: Partial<NFePDVConfig>): Promise<{ success: boolean; error?: string }> {
  try {
    await nfeConfigService.configurar(config as NFePDVConfig);
    return { success: true };
  } catch (error) {
    console.error('Erro ao salvar config NF-e:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' };
  }
}

export async function testNFeConfig(): Promise<{ success: boolean; message: string; details?: any }> {
  try {
    const result = await nfeConfigService.testarConfiguracao();
    return {
      success: result.sucesso,
      message: result.mensagem,
      details: result.detalhes
    };
  } catch (error) {
    console.error('Erro ao testar config NF-e:', error);
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Erro desconhecido ao testar configuração'
    };
  }
}