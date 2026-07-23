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
import type { Employee } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { DollarSign, Loader2 } from 'lucide-react';

type CashOpeningDialogProps = {
  isOpen: boolean;
  employee: Employee;
  onConfirm: (openingBalance: number) => void;
  onCancel: () => void;
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function CashOpeningDialog({ isOpen, employee, onConfirm, onCancel }: CashOpeningDialogProps) {
  const { toast } = useToast();
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) setAmount('');
  }, [isOpen]);

  const amountNumber = parseFloat(amount.replace(',', '.')) || 0;

  const handleConfirm = async () => {
    if (amountNumber < 0) {
      toast({ variant: 'destructive', title: 'Valor inválido', description: 'O valor não pode ser negativo.' });
      return;
    }
    setIsLoading(true);
    try {
      onConfirm(amountNumber);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Abertura de Caixa
          </DialogTitle>
          <DialogDescription>
            Informe o valor em dinheiro que está no caixa agora.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
            <p className="text-sm text-blue-700">Operador</p>
            <p className="font-bold text-blue-900">{employee.firstName} {employee.lastName}</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="opening-amount">Valor em Dinheiro no Caixa</Label>
            <Input
              id="opening-amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ex: 200,00"
              className="text-center text-2xl h-12"
              autoFocus
            />
          </div>
          <p className="text-xs text-center text-muted-foreground">
            Este valor será registrado como saldo inicial da sessão.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
          <Button onClick={handleConfirm} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DollarSign className="mr-2 h-4 w-4" />}
            Abrir Caixa ({formatCurrency(amountNumber)})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
