'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Calculator, Loader2, AlertTriangle } from 'lucide-react';

type CashClosingDialogProps = {
  isOpen: boolean;
  session: {
    id: string;
    openingBalance: number;
    expectedBalance: number;
    totalSales: number;
    totalCashSales: number;
    totalPixSales: number;
    totalCardSales: number;
    totalWithdrawals: number;
    totalSupplies: number;
    totalCancellations: number;
  };
  onConfirm: (cashInHand: number, notes?: string) => void;
  onCancel: () => void;
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function CashClosingDialog({ isOpen, session, onConfirm, onCancel }: CashClosingDialogProps) {
  const { toast } = useToast();
  const [cashInHand, setCashInHand] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCashInHand('');
      setNotes('');
    }
  }, [isOpen]);

  const cashInHandNumber = parseFloat(cashInHand.replace(',', '.')) || 0;
  const difference = cashInHandNumber - session.expectedBalance;
  const hasDifference = cashInHand && Math.abs(difference) > 0.01;

  const handleConfirm = () => {
    if (!cashInHand) {
      toast({ variant: 'destructive', title: 'Valor obrigatório', description: 'Informe o valor contado no caixa.' });
      return;
    }
    setIsLoading(true);
    try {
      onConfirm(cashInHandNumber, notes || undefined);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-lg" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Fechamento de Caixa
          </DialogTitle>
          <DialogDescription>
            Confira os valores e informe o dinheiro contado fisicamente.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Abertura</p>
              <p className="font-bold">{formatCurrency(session.openingBalance)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Vendas (Dinheiro)</p>
              <p className="font-bold text-green-600">+ {formatCurrency(session.totalCashSales)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Vendas (PIX)</p>
              <p className="font-bold text-blue-600">+ {formatCurrency(session.totalPixSales)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Vendas (Cartão)</p>
              <p className="font-bold text-purple-600">+ {formatCurrency(session.totalCardSales)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Sangrias</p>
              <p className="font-bold text-red-600">- {formatCurrency(session.totalWithdrawals)}</p>
            </div>
            <div className="bg-slate-50 rounded p-2">
              <p className="text-muted-foreground">Suprimentos</p>
              <p className="font-bold text-green-600">+ {formatCurrency(session.totalSupplies)}</p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
            <p className="text-sm text-blue-700">Valor Esperado</p>
            <p className="text-2xl font-bold text-blue-900">{formatCurrency(session.expectedBalance)}</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="cash-in-hand">Valor Contado no Caixa (Dinheiro)</Label>
            <Input
              id="cash-in-hand"
              value={cashInHand}
              onChange={(e) => setCashInHand(e.target.value)}
              placeholder="Ex: 475,00"
              className="text-center text-2xl h-12"
              autoFocus
            />
          </div>

          {hasDifference && (
            <div className={`flex items-center gap-2 p-3 rounded-lg ${difference > 0 ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <AlertTriangle className={`h-5 w-5 ${difference > 0 ? 'text-green-600' : 'text-red-600'}`} />
              <div>
                <p className={`font-bold ${difference > 0 ? 'text-green-700' : 'text-red-700'}`}>
                  Diferença: {difference > 0 ? '+' : ''}{formatCurrency(difference)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {difference > 0 ? 'Sobra no caixa' : 'Falta no caixa'}
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="notes">Observações (opcional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: troco faltando, moeda errada..."
              rows={2}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
          <Button onClick={handleConfirm} disabled={!cashInHand || isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Calculator className="mr-2 h-4 w-4" />}
            Fechar Caixa
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
