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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { Employee } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Lock, Loader2 } from 'lucide-react';

type PinLoginDialogProps = {
  isOpen: boolean;
  employees: Employee[];
  onLogin: (employee: Employee) => void;
  onCancel: () => void;
};

const ALLOWED_POSITIONS = ['Vendedor', 'Caixa', 'Gerente', 'Administrador'];

export function PinLoginDialog({ isOpen, employees, onLogin, onCancel }: PinLoginDialogProps) {
  const { toast } = useToast();
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!selectedEmployeeId) {
      toast({ variant: 'destructive', title: 'Selecione um funcionário' });
      return;
    }
    if (!pin || pin.length !== 4) {
      setError('PIN deve ter 4 dígitos');
      return;
    }

    const employee = employees.find(e => e.id === selectedEmployeeId);
    if (!employee) {
      toast({ variant: 'destructive', title: 'Funcionário não encontrado' });
      return;
    }
    if (!ALLOWED_POSITIONS.includes(employee.role)) {
      toast({ variant: 'destructive', title: 'Acesso Negado', description: `Cargo "${employee.role}" sem permissão` });
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/cash/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId: selectedEmployeeId, pin }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'PIN incorreto');
        setPin('');
        return;
      }

      onLogin(employee);
    } catch {
      setError('Erro de conexão');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin();
    if (e.key === 'Escape') onCancel();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md" onInteractOutside={(e) => e.preventDefault()} onKeyDown={handleKeyDown}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Login do Operador
          </DialogTitle>
          <DialogDescription>
            Selecione seu nome e digite seu PIN para acessar o PDV.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Funcionário</Label>
            <Select onValueChange={(v) => { setSelectedEmployeeId(v); setError(''); setPin(''); }}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {employees.map(e => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.firstName} {e.lastName} ({e.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>PIN (4 dígitos)</Label>
            <Input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setError(''); }}
              placeholder="••••"
              className="text-center text-2xl tracking-[0.5em] h-12"
              autoFocus
              disabled={!selectedEmployeeId}
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
          <Button onClick={handleLogin} disabled={!selectedEmployeeId || pin.length !== 4 || isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lock className="mr-2 h-4 w-4" />}
            Entrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
