'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { FileText, CheckCircle, XCircle, Upload, TestTube, AlertTriangle, Settings } from 'lucide-react';
import type { NFePDVConfig } from '@/lib/nfe';
import { getNFeConfig, saveNFeConfig, testNFeConfig } from '../actions';

interface NFeConfigDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const CONFIG_PADRAO: NFePDVConfig = {
  ambiente: 'homologacao',
  emitente: {
    razaoSocial: '',
    nomeFantasia: '',
    cnpj: '',
    inscricaoEstadual: '',
    regimetributario: 1,
    endereco: {
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      codigoMunicipio: 0,
      municipio: '',
      uf: '',
      cep: '',
    },
  },
  certificado: {
    caminhoArquivo: '',
    senha: '',
  },
  diretorios: {
    xmlAutorizadas: './xml/autorizadas',
    logs: './logs',
  },
};

export function NFeConfigDialog({ isOpen, onOpenChange }: NFeConfigDialogProps) {
  const { toast } = useToast();
  const [config, setConfig] = useState<NFePDVConfig>(CONFIG_PADRAO);
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      // Carregar configuração existente se houver
      getNFeConfig().then(existingConfig => {
        if (existingConfig) {
          setConfig(existingConfig);
        }
      });
    }
  }, [isOpen]);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const result = await saveNFeConfig(config);
      if (result.success) {
        toast({
          title: 'Configuração Salva',
          description: 'Configuração NF-e salva com sucesso!',
        });
        onOpenChange(false);
      } else {
        toast({
          variant: 'destructive',
          title: 'Erro ao Salvar',
          description: result.error || 'Erro desconhecido',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro ao Salvar',
        description: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    try {
      const results = await testNFeConfig();
      setTestResults(results);
      
      if (results.success) {
        toast({
          title: 'Teste Concluído',
          description: results.message,
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Erro no Teste',
          description: results.message,
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erro no Teste',
        description: error instanceof Error ? error.message : 'Erro desconhecido',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const updateConfig = (section: string, field: string, value: any) => {
    setConfig(prev => {
      if (section === 'emitente') {
        return {
          ...prev,
          emitente: {
            ...prev.emitente,
            [field]: value
          }
        };
      } else if (section === 'endereco') {
        return {
          ...prev,
          emitente: {
            ...prev.emitente,
            endereco: {
              ...prev.emitente.endereco,
              [field]: value
            }
          }
        };
      } else if (section === 'certificado') {
        return {
          ...prev,
          certificado: {
            ...prev.certificado,
            [field]: value
          }
        };
      } else if (section === 'diretorios') {
        return {
          ...prev,
          diretorios: {
            ...prev.diretorios,
            [field]: value
          }
        };
      }
      return { ...prev, [field]: value };
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuração NF-e
          </DialogTitle>
          <DialogDescription>
            Configure os dados da sua empresa para emissão de Notas Fiscais Eletrônicas
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="emitente" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="emitente">Emitente</TabsTrigger>
            <TabsTrigger value="certificado">Certificado</TabsTrigger>
            <TabsTrigger value="diretorios">Diretórios</TabsTrigger>
            <TabsTrigger value="teste">Teste</TabsTrigger>
          </TabsList>

          <TabsContent value="emitente" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Dados do Emitente</CardTitle>
                <CardDescription>Informações da sua empresa</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="razaoSocial">Razão Social*</Label>
                  <Input
                    id="razaoSocial"
                    value={config.emitente.razaoSocial}
                    onChange={(e) => updateConfig('emitente', 'razaoSocial', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="nomeFantasia">Nome Fantasia</Label>
                  <Input
                    id="nomeFantasia"
                    value={config.emitente.nomeFantasia}
                    onChange={(e) => updateConfig('emitente', 'nomeFantasia', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="cnpj">CNPJ*</Label>
                  <Input
                    id="cnpj"
                    value={config.emitente.cnpj}
                    onChange={(e) => updateConfig('emitente', 'cnpj', e.target.value)}
                    placeholder="00.000.000/0000-00"
                  />
                </div>
                <div>
                  <Label htmlFor="inscricaoEstadual">Inscrição Estadual*</Label>
                  <Input
                    id="inscricaoEstadual"
                    value={config.emitente.inscricaoEstadual}
                    onChange={(e) => updateConfig('emitente', 'inscricaoEstadual', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="ambiente">Ambiente*</Label>
                  <Select value={config.ambiente} onValueChange={(value) => updateConfig('', 'ambiente', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="homologacao">Homologação</SelectItem>
                      <SelectItem value="producao">Produção</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="ambiente">Ambiente*</Label>
                  <Select value={config.ambiente} onValueChange={(value) => updateConfig('', 'ambiente', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="homologacao">Homologação</SelectItem>
                      <SelectItem value="producao">Produção</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="regimeTributario">Regime Tributário*</Label>
                  <Select value={config.emitente.regimetributario.toString()} onValueChange={(value) => updateConfig('emitente', 'regimetributario', parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Simples Nacional</SelectItem>
                      <SelectItem value="2">Lucro Presumido</SelectItem>
                      <SelectItem value="3">Lucro Real</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="telefone">Telefone</Label>
                  <Input
                    id="telefone"
                    value={config.emitente.endereco.telefone}
                    onChange={(e) => updateConfig('endereco', 'telefone', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Endereço do Emitente</CardTitle>
                <CardDescription>Endereço fiscal da empresa</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="logradouro">Logradouro*</Label>
                  <Input
                    id="logradouro"
                    value={config.emitente.endereco.logradouro}
                    onChange={(e) => updateConfig('endereco', 'logradouro', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="numero">Número</Label>
                  <Input
                    id="numero"
                    value={config.emitente.endereco.numero}
                    onChange={(e) => updateConfig('endereco', 'numero', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="complemento">Complemento</Label>
                  <Input
                    id="complemento"
                    value={config.emitente.endereco.complemento}
                    onChange={(e) => updateConfig('endereco', 'complemento', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="bairro">Bairro*</Label>
                  <Input
                    id="bairro"
                    value={config.emitente.endereco.bairro}
                    onChange={(e) => updateConfig('endereco', 'bairro', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="municipio">Município*</Label>
                  <Input
                    id="municipio"
                    value={config.emitente.endereco.municipio}
                    onChange={(e) => updateConfig('endereco', 'municipio', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="codigoMunicipio">Código Município*</Label>
                  <Input
                    id="codigoMunicipio"
                    type="number"
                    value={config.emitente.endereco.codigoMunicipio}
                    onChange={(e) => updateConfig('endereco', 'codigoMunicipio', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="uf">UF*</Label>
                  <Select value={config.emitente.endereco.uf} onValueChange={(value) => updateConfig('endereco', 'uf', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'].map(uf => (
                        <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="cep">CEP*</Label>
                  <Input
                    id="cep"
                    value={config.emitente.endereco.cep}
                    onChange={(e) => updateConfig('endereco', 'cep', e.target.value)}
                    placeholder="00000-000"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="certificado" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Certificado Digital</CardTitle>
                <CardDescription>Configure o certificado A1 para assinatura das NF-e</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="caminhoArquivo">Arquivo do Certificado*</Label>
                  <Input
                    id="caminhoArquivo"
                    value={config.certificado.caminhoArquivo}
                    onChange={(e) => updateConfig('certificado', 'caminhoArquivo', e.target.value)}
                    placeholder="caminho/para/certificado.pfx"
                  />
                </div>
                <div>
                  <Label htmlFor="senha">Senha do Certificado*</Label>
                  <Input
                    id="senha"
                    type="password"
                    value={config.certificado.senha}
                    onChange={(e) => updateConfig('certificado', 'senha', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="diretorios" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Diretórios</CardTitle>
                <CardDescription>Configure onde os arquivos serão salvos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="xmlAutorizadas">XML Autorizadas</Label>
                  <Input
                    id="xmlAutorizadas"
                    value={config.diretorios.xmlAutorizadas}
                    onChange={(e) => updateConfig('diretorios', 'xmlAutorizadas', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="logs">Logs</Label>
                  <Input
                    id="logs"
                    value={config.diretorios.logs}
                    onChange={(e) => updateConfig('diretorios', 'logs', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="teste" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Teste de Configuração</CardTitle>
                <CardDescription>Verifique se sua configuração está correta</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={handleTest} 
                  disabled={isTesting}
                  className="w-full"
                >
                  {isTesting ? (
                    <>
                      <TestTube className="h-4 w-4 mr-2 animate-pulse" />
                      Testando...
                    </>
                  ) : (
                    <>
                      <TestTube className="h-4 w-4 mr-2" />
                      Testar Configuração
                    </>
                  )}
                </Button>

                {testResults && (
                  <div className={`p-4 rounded-lg ${testResults.success ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} border`}>
                    <div className="flex items-center gap-2 mb-2">
                      {testResults.success ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <Badge variant={testResults.success ? 'default' : 'destructive'}>
                        {testResults.success ? 'Sucesso' : 'Erro'}
                      </Badge>
                    </div>
                    <p className="text-sm">{testResults.message}</p>
                    {testResults.details && (
                      <div className="mt-2 text-xs text-gray-600">
                        <pre>{JSON.stringify(testResults.details, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? (
              <>
                <Upload className="h-4 w-4 mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Salvar Configuração
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}