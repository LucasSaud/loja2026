'use client';

import { Button } from '@/components/ui/button';
import { ArrowDownUp, Calculator, Clock } from 'lucide-react';
import type { CashSession } from '@/lib/types';

type CashSessionBarProps = {
  session: CashSession;
  employeeName: string;
  onSangria: () => void;
  onSuprimento: () => void;
  onClose: () => void;
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const formatTime = (date: Date) =>
  new Date(date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export function CashSessionBar({ session, employeeName, onSangria, onSuprimento, onClose }: CashSessionBarProps) {
  return (
    <div className="flex items-center justify-between bg-green-600 text-white px-4 py-2 text-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full bg-green-300 animate-pulse" />
          <span className="font-bold">Caixa Aberto</span>
        </div>
        <span>Operador: {employeeName}</span>
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Desde {formatTime(session.openedAt)}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="mr-2">Saldo esperado: {formatCurrency(session.expectedBalance)}</span>
        <Button size="sm" variant="outline" className="text-white border-white/30 hover:bg-green-700" onClick={onSangria}>
          <ArrowDownUp className="mr-1 h-3 w-3" />
          Sangria
        </Button>
        <Button size="sm" variant="outline" className="text-white border-white/30 hover:bg-green-700" onClick={onSuprimento}>
          <ArrowDownUp className="mr-1 h-3 w-3" />
          Suprimento
        </Button>
        <Button size="sm" variant="outline" className="text-white border-red-300 hover:bg-red-600" onClick={onClose}>
          <Calculator className="mr-1 h-3 w-3" />
          Fechar Caixa
        </Button>
      </div>
    </div>
  );
}
