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
import type { Customer, Sale, TermPaymentMethod } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { CalendarIcon, Info } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Checkbox } from '@/components/ui/checkbox';

export type FinalizeSaleDetails = {
    customer: Customer;
    installments: number;
    paymentMethod: Sale['paymentMethod'];
    dueDate?: string;
    termPaymentMethod?: TermPaymentMethod;
    customerCPF?: string;
    cardNumber?: string;
    emitirNFe?: boolean;
}

type FinalizeSaleDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  subtotal: number;
  customers: Customer[];
  saleType: 'prazo' | 'parcelado';
  onConfirm: (details: FinalizeSaleDetails) => void;
};

const formatCurrency = (value: number) => {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

export function FinalizeSaleDialog({
  isOpen,
  onOpenChange,
  subtotal,
  customers,
  saleType,
  onConfirm,
}: FinalizeSaleDialogProps) {
  const { toast } = useToast();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [installments, setInstallments] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<Sale['paymentMethod']>('Prazo');
  const [dueDate, setDueDate] = useState<Date | undefined>(new Date());
  const [termPaymentMethod, setTermPaymentMethod] = useState<TermPaymentMethod>('Boleto');
  const [customerCPF, setCustomerCPF] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [emitirNFe, setEmitirNFe] = useState(false);
  
  useEffect(() => {
    if (isOpen) {
        setSelectedCustomerId(null);
        setCustomerCPF('');
        setCardNumber('');
        setEmitirNFe(false);
        if (saleType === 'prazo') {
            setInstallments(1);
            setPaymentMethod('Prazo')
            setDueDate(new Date(new Date().setDate(new Date().getDate() + 30))); // Default 30 days
            setTermPaymentMethod('Boleto');
        } else {
            setInstallments(1);
            setPaymentMethod('Parcelado')
        }
    }
  }, [saleType, isOpen]);

  const installmentValue = subtotal > 0 && installments > 0 ? subtotal / installments : 0;

  const handleConfirm = () => {
    let customer = customers.find(c => c.id === selectedCustomerId);
    
    if (!customer) {
        customer = customers.find(c => c.email === 'consumidor@final.com');
        if (!customer) {
             toast({
                variant: 'destructive',
                title: 'Cliente Padrão não encontrado',
                description: 'Não foi possível encontrar o cliente "Consumidor Final".'
            });
            return;
        }
    }
    
    if (saleType === 'prazo' && !dueDate) {
        toast({
            variant: 'destructive',
            title: 'Data de Vencimento',
            description: 'Por favor, selecione uma data de vencimento.'
        });
        return;
    }

    if (saleType === 'parcelado' && (!customerCPF || !cardNumber)) {
         toast({
            variant: 'destructive',
            title: 'Campos Obrigatórios',
            description: 'CPF e número do cartão são obrigatórios para venda parcelada.'
        });
        return;
    }

    const finalPaymentMethod = saleType === 'parcelado' ? 'Parcelado' : 'Prazo';
    onConfirm({ 
        customer, 
        installments, 
        paymentMethod: finalPaymentMethod,
        dueDate: saleType === 'prazo' ? dueDate?.toISOString() : undefined,
        termPaymentMethod: saleType === 'prazo' ? termPaymentMethod : undefined,
        customerCPF: saleType === 'parcelado' ? customerCPF : undefined,
        cardNumber: saleType === 'parcelado' ? cardNumber : undefined,
        emitirNFe,
     });
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Finalizar Venda {saleType === 'prazo' ? 'a Prazo' : 'Parcelada'}</DialogTitle>
          <DialogDescription>
            Selecione o cliente e as condições de pagamento. Deixar em branco para "Consumidor Final".
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
            <div className="grid gap-2">
                <Label htmlFor="customer">Cliente (Opcional)</Label>
                 <Select onValueChange={setSelectedCustomerId} value={selectedCustomerId || ''}>
                    <SelectTrigger id="customer">
                        <SelectValue placeholder="Selecione um cliente" />
                    </SelectTrigger>
                    <SelectContent>
                        {customers.map(customer => (
                            <SelectItem key={customer.id} value={customer.id}>{customer.firstName} {customer.lastName}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          
            {saleType === 'parcelado' && (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor="customer-cpf">CPF do Cliente</Label>
                        <Input
                        id="customer-cpf"
                        value={customerCPF}
                        onChange={(e) => setCustomerCPF(e.target.value)}
                        placeholder="000.000.000-00"
                        />
                    </div>
                     <div className="grid gap-2">
                        <Label htmlFor="card-number">4 Últimos Dígitos do Cartão</Label>
                        <Input
                        id="card-number"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="1234"
                        maxLength={4}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="installments">Nº de Parcelas</Label>
                        <Input
                        id="installments"
                        type="number"
                        value={installments}
                        onChange={(e) => setInstallments(Math.max(1, parseInt(e.target.value, 10) || 1))}
                        min="1"
                        />
                        {installments > 1 && (
                            <p className="text-sm text-center text-muted-foreground mt-2">
                                {installments}x de {formatCurrency(installmentValue)}
                            </p>
                        )}
                    </div>
                </>
            )}
             {saleType === 'prazo' && (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor="dueDate">Data de Vencimento</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-full justify-start text-left font-normal",
                                        !dueDate && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {dueDate ? format(dueDate, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={dueDate}
                                    onSelect={setDueDate}
                                    initialFocus
                                    locale={ptBR}
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                     <div className="grid gap-2">
                        <Label htmlFor="termPaymentMethod">Forma de Pagamento</Label>
                        <Select onValueChange={(value) => setTermPaymentMethod(value as TermPaymentMethod)} value={termPaymentMethod}>
                            <SelectTrigger id="termPaymentMethod">
                                <SelectValue placeholder="Selecione a forma de pagamento" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Boleto">Boleto Bancário</SelectItem>
                                <SelectItem value="Transferencia">Transferência Bancária</SelectItem>
                                <SelectItem value="Cheque">Cheque</SelectItem>
                                <SelectItem value="Outro">Outro</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </>
             )}

            <div className="flex items-center space-x-2">
                <Checkbox 
                    id="emitir-nfe" 
                    checked={emitirNFe}
                    onCheckedChange={(checked) => setEmitirNFe(checked as boolean)}
                />
                <Label 
                    htmlFor="emitir-nfe" 
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                    Emitir Nota Fiscal Eletrônica (NF-e)
                </Label>
            </div>

            {emitirNFe && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-sm text-blue-700">
                        <Info className="h-4 w-4" />
                        <span>
                            Após confirmar a venda, você será direcionado para preencher os dados da NF-e.
                        </span>
                    </div>
                </div>
            )}
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleConfirm}>Confirmar Venda</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
