'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Search, 
  Download, 
  Eye, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Filter, 
  Printer,
  FileText 
} from 'lucide-react';

// Tipos locais (já que o arquivo types não existe)
interface ClienteNFEDialog {
  nome: string;
  documento: string;
}

interface NFEmitidaDialog {
  id: string;
  numero: number;
  serie: string;
  chave: string;
  protocolo: string;
  dataEmissao: string;
  dataAutorizacao?: string;
  cliente: ClienteNFEDialog;
  valor: number;
  status: 'autorizada' | 'rejeitada' | 'processando' | 'cancelada';
  ambiente: 'homologacao' | 'producao';
  naturezaOperacao: string;
  xml?: string;
  danfe?: string;
}

interface ConsultaNFEDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ConsultaNFEDialog({ isOpen, onOpenChange }: ConsultaNFEDialogProps) {
  const [nfeEmitidas, setNfeEmitidas] = useState<NFEmitidaDialog[]>([]);
  const [nfeSelecionada, setNfeSelecionada] = useState<NFEmitidaDialog | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('todas');
  const [selectedAmbiente, setSelectedAmbiente] = useState<string>('todos');
  const [isLoading, setIsLoading] = useState(false);

  // Carregar dados otimizados
  useEffect(() => {
    if (isOpen) {
      carregarNFEmitidasOtimizadas();
    }
  }, [isOpen]);

  const carregarNFEmitidasOtimizadas = () => {
    setIsLoading(true);
    
    try {
      // Dados essenciais para demonstração (reduzido para evitar erro de data)
      const simuladas: NFEmitidaDialog[] = [
        {
          id: '1',
          numero: 1001,
          serie: '1',
          chave: '412305123456789012345678901234567890',
          protocolo: '123456789012345',
          dataEmissao: '2024-01-23T10:30:00Z',
          dataAutorizacao: '2024-01-23T10:31:15Z',
          cliente: { nome: 'João Silva', documento: '123456789012345' },
          valor: 150.50,
          status: 'autorizada',
          ambiente: 'producao',
          naturezaOperacao: 'VENDA DE MERCADORIA',
        },
        {
          id: '2',
          numero: 1002,
          serie: '1',
          chave: '412305123456789012345678901234567891',
          protocolo: '123456789012346',
          dataEmissao: '2024-01-23T11:15:00Z',
          dataAutorizacao: '2024-01-23T11:16:30Z',
          cliente: { nome: 'Maria Santos', documento: '987654321000' },
          valor: 89.90,
          status: 'autorizada',
          ambiente: 'producao',
          naturezaOperacao: 'VENDA DE MERCADORIA',
        },
        {
          id: '3',
          numero: 1003,
          serie: '1',
          chave: '412305123456789012345678901234567892',
          protocolo: '',
          dataEmissao: '2024-01-23T14:20:00Z',
          cliente: { nome: 'Pedro Costa', documento: '456789123000' },
          valor: 235.00,
          status: 'rejeitada',
          ambiente: 'homologacao',
          naturezaOperacao: 'VENDA DE MERCADORIA',
        }
      ];

      setNfeEmitidas(simuladas);
    } catch (error) {
      console.error('Erro ao carregar NF-e:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('pt-BR');
    } catch {
      return dateString;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'autorizada':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejeitada':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'processando':
        return <RefreshCw className="h-4 w-4 text-yellow-600 animate-spin" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'autorizada':
        return 'default';
      case 'rejeitada':
        return 'destructive';
      case 'processando':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const filtrarNFes = () => {
    return nfeEmitidas.filter(nfe => {
      const matchSearch = !searchTerm || 
        nfe.numero.toString().includes(searchTerm) ||
        nfe.cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        nfe.cliente.documento.includes(searchTerm) ||
        nfe.chave.includes(searchTerm);

      const matchStatus = selectedStatus === 'todas' || nfe.status === selectedStatus;
      const matchAmbiente = selectedAmbiente === 'todos' || nfe.ambiente === selectedAmbiente;

      return matchSearch && matchStatus && matchAmbiente;
    });
  };

  const consultarNFE = async (nfe: NFEmitidaDialog) => {
    try {
      // Simular consulta
      console.log('Consultando NF-e:', nfe.chave);
      // Lógica de consulta real aqui
    } catch (error) {
      console.error('Erro ao consultar NF-e:', error);
    }
  };

  const downloadXML = (nfe: NFEmitidaDialog) => {
    try {
      // Simular download
      const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>
<nfeProc versao="4.00">
  <NFe xmlns="http://www.portalfiscal.inf.br/nfe">
    <infNFe Id="NFe${nfe.chave}" versao="4.00">
      <ide>
        <nNF>${nfe.numero}</nNF>
        <serie>${nfe.serie}</serie>
      </ide>
    </infNFe>
  </NFe>
</nfeProc>`], { type: 'text/xml' });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NFe_${nfe.numero.toString().padStart(9, '0')}.xml`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao baixar XML:', error);
    }
  };

  const imprimirDANFE = (nfe: NFEmitidaDialog) => {
    try {
      // Simular impressão
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>DANFE - NF-e ${nfe.numero}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; margin-bottom: 30px; }
                .info { margin-bottom: 20px; }
                .info-row { display: flex; margin-bottom: 5px; }
                .label { font-weight: bold; width: 150px; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>DANFE - DOCUMENTO AUXILIAR DA NOTA FISCAL ELETRÔNICA</h1>
                <h2>NF-e ${nfe.numero}</h2>
              </div>
              <div class="info">
                <div class="info-row">
                  <span class="label">Chave de Acesso:</span>
                  <span>${nfe.chave}</span>
                </div>
                <div class="info-row">
                  <span class="label">Data de Emissão:</span>
                  <span>${formatDate(nfe.dataEmissao)}</span>
                </div>
                <div class="info-row">
                  <span class="label">Cliente:</span>
                  <span>${nfe.cliente.nome} (${nfe.cliente.documento})</span>
                </div>
                <div class="info-row">
                  <span class="label">Valor Total:</span>
                  <span>${formatCurrency(nfe.valor)}</span>
                </div>
              </div>
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    } catch (error) {
      console.error('Erro ao imprimir DANFE:', error);
    }
  };

  const exportarCSV = () => {
    try {
      const headers = ['Número', 'Série', 'Chave', 'Cliente', 'Documento', 'Valor', 'Status', 'Ambiente', 'Emissão'];
      const rows = filtrarNFes().map(nfe => [
        nfe.numero,
        nfe.serie,
        nfe.chave,
        nfe.cliente.nome,
        nfe.cliente.documento,
        nfe.valor.toFixed(2),
        nfe.status,
        nfe.ambiente,
        formatDate(nfe.dataEmissao)
      ]);

      const csvContent = [headers, ...rows].map(row => 
        row.map(cell => `"${cell}"`).join(',')
      ).join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nfes_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erro ao exportar CSV:', error);
    }
  };

  const nfeFiltradas = filtrarNFes();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Consultar NF-e Emitidas
          </DialogTitle>
          <DialogDescription>
            Visualize e gerencie todas as notas fiscais eletrônicas emitidas
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 flex-1 overflow-hidden">
          {/* Filtros */}
          <Card>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar por número, cliente, chave..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todos Status</SelectItem>
                    <SelectItem value="autorizada">Autorizadas</SelectItem>
                    <SelectItem value="rejeitada">Rejeitadas</SelectItem>
                    <SelectItem value="processando">Processando</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedAmbiente} onValueChange={setSelectedAmbiente}>
                  <SelectTrigger>
                    <SelectValue placeholder="Ambiente" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos Ambientes</SelectItem>
                    <SelectItem value="producao">Produção</SelectItem>
                    <SelectItem value="homologacao">Homologação</SelectItem>
                  </SelectContent>
                </Select>

                <Button onClick={exportarCSV} variant="outline" className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar CSV
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Lista de NF-e */}
          <Card className="flex-1 overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">
                  NF-e Encontradas ({nfeFiltradas.length})
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={carregarNFEmitidasOtimizadas}
                  disabled={isLoading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
              </div>
            </CardHeader>
            
            <CardContent className="p-0 flex-1">
              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
                </div>
              ) : nfeFiltradas.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma NF-e encontrada</h3>
                  <p className="text-gray-500">
                    {searchTerm || selectedStatus !== 'todas' || selectedAmbiente !== 'todos'
                      ? 'Tente ajustar os filtros para encontrar mais resultados.'
                      : 'Nenhuma nota fiscal foi emitida ainda.'}
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="divide-y">
                    {nfeFiltradas.map((nfe) => (
                      <div
                        key={nfe.id}
                        className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => setNfeSelecionada(nfe)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getStatusIcon(nfe.status)}
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">NF-e {nfe.numero}</span>
                                <Badge variant={getStatusVariant(nfe.status)}>
                                  {nfe.status}
                                </Badge>
                                <Badge variant={nfe.ambiente === 'producao' ? 'default' : 'secondary'}>
                                  {nfe.ambiente}
                                </Badge>
                              </div>
                              <div className="text-sm text-gray-600 space-y-1">
                                <p>Cliente: {nfe.cliente.nome} ({nfe.cliente.documento})</p>
                                <p>Chave: {nfe.chave}</p>
                                <div className="flex items-center gap-4">
                                  <span>Emissão: {formatDate(nfe.dataEmissao)}</span>
                                  {nfe.dataAutorizacao && (
                                    <span>Autorização: {formatDate(nfe.dataAutorizacao)}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="font-medium">{formatCurrency(nfe.valor)}</p>
                              <p className="text-sm text-gray-500">{nfe.naturezaOperacao}</p>
                            </div>
                            
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  consultarNFE(nfe);
                                }}
                              >
                                <Search className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  downloadXML(nfe);
                                }}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  imprimirDANFE(nfe);
                                }}
                              >
                                <Printer className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Modal de Detalhes */}
        {nfeSelecionada && (
          <Dialog open={!!nfeSelecionada} onOpenChange={() => setNfeSelecionada(null)}>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Detalhes da NF-e
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Número</Label>
                    <p className="font-medium">NF-e {nfeSelecionada.numero}</p>
                  </div>
                  <div>
                    <Label>Série</Label>
                    <p className="font-medium">{nfeSelecionada.serie}</p>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(nfeSelecionada.status)}
                      <Badge variant={getStatusVariant(nfeSelecionada.status)}>
                        {nfeSelecionada.status}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label>Ambiente</Label>
                    <Badge variant={nfeSelecionada.ambiente === 'producao' ? 'default' : 'secondary'}>
                      {nfeSelecionada.ambiente}
                    </Badge>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <Label className="text-base font-medium">Chave de Acesso</Label>
                  <p className="font-mono text-sm break-all mt-1">{nfeSelecionada.chave}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Protocolo</Label>
                    <p className="font-medium">{nfeSelecionada.protocolo || 'Pendente'}</p>
                  </div>
                  <div>
                    <Label>Valor Total</Label>
                    <p className="font-medium">{formatCurrency(nfeSelecionada.valor)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Data de Emissão</Label>
                    <p className="font-medium">{formatDate(nfeSelecionada.dataEmissao)}</p>
                  </div>
                  <div>
                    <Label>Data de Autorização</Label>
                    <p className="font-medium">
                      {nfeSelecionada.dataAutorizacao 
                        ? formatDate(nfeSelecionada.dataAutorizacao) 
                        : 'Pendente'}
                    </p>
                  </div>
                </div>

                <div>
                  <Label>Cliente</Label>
                  <div className="mt-1">
                    <p className="font-medium">{nfeSelecionada.cliente.nome}</p>
                    <p className="text-sm text-gray-600">{nfeSelecionada.cliente.documento}</p>
                  </div>
                </div>

                <div>
                  <Label>Natureza da Operação</Label>
                  <p className="font-medium">{nfeSelecionada.naturezaOperacao}</p>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button onClick={() => downloadXML(nfeSelecionada)}>
                    <Download className="h-4 w-4 mr-2" />
                    Baixar XML
                  </Button>
                  <Button onClick={() => imprimirDANFE(nfeSelecionada)}>
                    <Printer className="h-4 w-4 mr-2" />
                    Imprimir DANFE
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </DialogContent>
    </Dialog>
  );
}