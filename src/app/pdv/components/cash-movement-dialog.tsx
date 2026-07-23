'use client';

import { useState } from 'react';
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
import { ArrowDownUp, Loader2 } from 'lucide-react';

type CashMovementDialogProps = {
  isOpen: boolean;
  type: 'Sangria' | 'Suprimento';
  onConfirm: (amount: number, description: string) => void;
  onCancel: () => void;
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function CashMovementDialog({ isOpen, type, onConfirm, onCancel }: CashMovementDialogProps) {
  const { toast } = useToast();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const amountNumber = parseFloat(amount.replace(',', '.')) || 0;
  const isSangria = type === 'Sangria';

  const handleConfirm = () => {
    if (amountNumber <= 0) {
      toast({ variant: 'destructive', title: 'Valor inválido', description: 'O valor deve ser maior que zero.' });
      return;
    }
    if (!description.trim()) {
      toast({ variant: 'destructive', title: 'Descrição obrigatória', description: 'Informe o motivo.' });
      return;
    }
    setIsLoading(true);
    try {
      onConfirm(isSangria ? -amountNumber : amountNumber, description);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowDownUp className="h-5 w-5" />
            {type}
          </DialogTitle>
          <DialogDescription>
            {isSangria ? 'Registre uma retirada de dinheiro do caixa.' : 'Registre uma entrada de dinheiro no caixa.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Valor</Label>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ex: 50,00"
              className="text-center text-2xl h-12"
              autoFocus
            />
          </div>
          <div className="grid gap-2">
            <Label>Motivo / Descrição</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Pagamento de frete, troco para cliente..."
              rows={2}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
          <Button onClick={handleConfirm} disabled={!amount || !description.trim() || isLoading}
            variant={isSangria ? 'destructive' : 'default'}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArrowDownUp className="mr-2 h-4 w-4" />}
            Confirmar {type} ({formatCurrency(Math.abs(amountNumber))})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
