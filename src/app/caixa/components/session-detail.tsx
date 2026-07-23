'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, ArrowDownUp, ShoppingCart, AlertTriangle } from 'lucide-react';

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatDate = (date: Date) =>
  new Date(date).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

type SessionDetailProps = {
  sessionId: string;
  onBack: () => void;
};

export function SessionDetail({ sessionId, onBack }: SessionDetailProps) {
  const [report, setReport] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, [sessionId]);

  const fetchReport = async () => {
    try {
      const response = await fetch(`/api/cash/sessions/${sessionId}`);
      const data = await response.json();
      setReport(data.data);
    } catch {
      console.error('Erro ao carregar detalhes');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <Skeleton className="h-96 w-full" />;
  if (!report) return <div className="text-center py-8 text-muted-foreground">Sessão não encontrada.</div>;

  const { session, summary } = report;

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Voltar
      </Button>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sessão de Caixa</h2>
          <p className="text-muted-foreground">{formatDate(session.openedAt)} {session.closedAt ? `- ${formatDate(session.closedAt)}` : ''}</p>
        </div>
        <Badge variant={session.status === 'Aberto' ? 'default' : 'secondary'}>
          {session.status}
        </Badge>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Abertura</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatCurrency(summary.openingBalance)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Esperado</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatCurrency(summary.expectedBalance)}</p></CardContent>
        </Card>
        {summary.cashInHand !== null && (
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Contado</CardTitle></CardHeader>
            <CardContent><p className="text-2xl font-bold">{formatCurrency(summary.cashInHand)}</p></CardContent>
          </Card>
        )}
        {summary.difference !== null && (
          <Card className={summary.difference >= 0 ? 'bg-green-50' : 'bg-red-50'}>
            <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Diferença</CardTitle></CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold flex items-center gap-1 ${summary.difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {summary.difference < 0 && <AlertTriangle className="h-5 w-5" />}
                {summary.difference >= 0 ? '+' : ''}{formatCurrency(summary.difference)}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Movements */}
      <Card>
        <CardHeader><CardTitle>Movimentações</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            {session.movements?.map((m: any) => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${m.type === 'Venda' ? 'bg-green-100' : m.type === 'Sangria' ? 'bg-red-100' : 'bg-blue-100'}`}>
                    {m.type === 'Venda' ? <ShoppingCart className="h-4 w-4 text-green-600" /> : <ArrowDownUp className={`h-4 w-4 ${m.type === 'Sangria' ? 'text-red-600' : 'text-blue-600'}`} />}
                  </div>
                  <div>
                    <p className="font-medium">{m.description}</p>
                    <p className="text-xs text-muted-foreground">{m.type} {m.paymentMethod ? `- ${m.paymentMethod}` : ''}</p>
                  </div>
                </div>
                <span className={`font-bold ${m.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {m.amount >= 0 ? '+' : ''}{formatCurrency(m.amount)}
                </span>
              </div>
            ))}
            {(!session.movements || session.movements.length === 0) && (
              <p className="text-center text-muted-foreground py-4">Nenhuma movimentação registrada.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
