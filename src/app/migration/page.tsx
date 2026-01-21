'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useRouter } from 'next/navigation';
import { runMigration as startMigrating, checkDataExists as checkIfNeedsMigration } from '@/lib/migrations/migration.actions';
import { Loader2, CheckCircle, AlertCircle, Database, Shield, TrendingUp } from 'lucide-react';

export default function MigrationPage() {
  const router = useRouter();
  const [isMigrating, setIsMigrating] = useState(false);
  const [hasLegacyData, setHasLegacyData] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkIfNeedsMigration().then(setHasLegacyData);
  }, []);

  const startMigration = async () => {
    setIsMigrating(true);
    setError(null);
    
    try {
      const result = await startMigrating();
      
      if (result.errors && result.errors.length > 0) {
        setError(result.errors[0]);
        return;
      }

      // Redirect to dashboard after successful migration
      setTimeout(() => {
        router.push('/pdv');
      }, 2000);
      
    } catch (err) {
      setError('Falha ao iniciar migração. Por favor, contate o suporte.');
    } finally {
      setIsMigrating(false);
    }
  };

  const handleSkipMigration = () => {
    if (confirm('Tem certeza que deseja pular a migração? Seus dados antigos não estarão disponíveis.')) {
      router.push('/pdv');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-xl border-0">
        <CardHeader className="text-center pb-6">
          <div className="h-16 w-16 mx-auto mb-4 text-blue-500 rounded-full bg-blue-100 flex items-center justify-center">
            <Database className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl font-bold text-gray-900">
            Bem-vindo ao Loja2026 PDV v2.0
          </CardTitle>
          <CardDescription className="text-lg text-gray-600 mt-2">
            {hasLegacyData 
              ? 'Detectamos dados na versão antiga. Vamos migrá-los para o novo sistema.'
              : 'Sistema atualizado e pronto para usar!'
            }
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-8">
          {hasLegacyData ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="h-12 w-12 text-blue-600 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="font-medium text-blue-900">Performance 10x Melhor</span>
                    <p className="text-sm text-gray-600 mt-1">Banco de dados SQLite otimizado</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="h-12 w-12 text-green-600 flex items-center justify-center">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="font-medium text-green-900">Busca Avançada</span>
                    <p className="text-sm text-gray-600 mt-1">Pesquisa por nome, SKU, código de barras</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="h-12 w-12 text-purple-600 flex items-center justify-center">
                    <Database className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="font-medium text-purple-900">Relatórios Detalhados</span>
                    <p className="text-sm text-gray-600 mt-1">Análises completas de vendas e estoque</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="h-12 w-12 text-orange-600 flex items-center justify-center">
                    <Shield className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="font-medium text-orange-900">Backup Automático</span>
                    <p className="text-sm text-gray-600 mt-1">Seus dados sempre protegidos</p>
                  </div>
                </div>
              </div>

              <Alert className="bg-blue-50 border-blue-200">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  <strong>Segurança Garantida:</strong> A migração preservará 100% dos seus dados atuais 
                  e criará um backup automático antes de iniciar.
                </AlertDescription>
              </Alert>

              {error && (
                <Alert className="bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-800">{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-3 pt-4">
                <Button 
                  onClick={startMigration} 
                  size="lg" 
                  className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
                  disabled={isMigrating}
                >
                  {isMigrating ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                      Migrando seus dados...
                    </>
                  ) : (
                    <>
                      <Database className="h-5 w-5 mr-2" />
                      Iniciar Migração Automática
                    </>
                  )}
                </Button>

                <Button 
                  variant="outline" 
                  onClick={handleSkipMigration} 
                  className="w-full h-10 text-gray-600 border-gray-300 hover:bg-gray-50"
                  disabled={isMigrating}
                >
                  Pular Migração (Não Recomendado)
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Sistema Já Atualizado!
              </h3>
              <p className="text-gray-600 mb-6">
                Seus dados já estão no novo formato e o sistema está pronto para uso.
              </p>
              <Button 
                onClick={() => router.push('/pdv')} 
                size="lg"
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                Ir para o PDV
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}