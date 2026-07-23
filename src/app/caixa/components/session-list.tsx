'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye, Lock, Unlock } from 'lucide-react';

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatDate = (date: Date) =>
  new Date(date).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

type Session = {
  id: string;
  employeeId: string;
  status: 'Aberto' | 'Fechado';
  openingBalance: number;
  closingBalance?: number;
  expectedBalance: number;
  difference?: number;
  totalSales: number;
  openedAt: Date;
  closedAt?: Date;
};

type SessionListProps = {
  onSelectSession: (sessionId: string) => void;
};

export function SessionList({ onSelectSession }: SessionListProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/cash/sessions?limit=50');
      const data = await response.json();
      setSessions(data.data || []);
    } catch {
      console.error('Erro ao carregar sessões');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-40" />)}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sessions.map(session => (
        <Card key={session.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => onSelectSession(session.id)}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">
                {formatDate(session.openedAt)}
              </CardTitle>
              <Badge variant={session.status === 'Aberto' ? 'default' : 'secondary'}>
                {session.status === 'Aberto' ? <Unlock className="mr-1 h-3 w-3" /> : <Lock className="mr-1 h-3 w-3" />}
                {session.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Abertura:</span>
                <span className="font-bold">{formatCurrency(session.openingBalance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Vendas:</span>
                <span className="font-bold text-green-600">{formatCurrency(session.totalSales)}</span>
              </div>
              {session.status === 'Fechado' && session.difference !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Diferença:</span>
                  <span className={`font-bold ${session.difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {session.difference >= 0 ? '+' : ''}{formatCurrency(session.difference)}
                  </span>
                </div>
              )}
            </div>
            <Button variant="outline" size="sm" className="w-full mt-3" onClick={(e) => { e.stopPropagation(); onSelectSession(session.id); }}>
              <Eye className="mr-1 h-3 w-3" />
              Ver Detalhes
            </Button>
          </CardContent>
        </Card>
      ))}
      {sessions.length === 0 && (
        <div className="col-span-full text-center py-8 text-muted-foreground">
          Nenhuma sessão de caixa encontrada.
        </div>
      )}
    </div>
  );
}
