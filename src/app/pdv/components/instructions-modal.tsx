import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  X, 
  Keyboard, 
  Package, 
  CreditCard,
  User,
  DollarSign,
  Search,
  HelpCircle,
  Tag
} from 'lucide-react';

interface InstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InstructionsModal({ isOpen, onClose }: InstructionsModalProps) {
  const ShortcutCard = ({ shortcut, description }: { shortcut: string; description: string }) => (
    <div className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-50 transition-colors">
      <div className="flex-shrink-0">
        <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">
          {shortcut}
        </kbd>
      </div>
      <p className="text-sm text-gray-700">{description}</p>
    </div>
  );

  const basicSection = [
    { shortcut: "F6", description: "Buscar produtos por código, nome ou código de barras" },
    { shortcut: "ENTER", description: "Adicionar item selecionado ao carrinho" },
    { shortcut: "ESC", description: "Limpar busca e cancelar operação atual" },
    { shortcut: "TAB", description: "Navegar entre campos de quantidade e unidade" },
  ];

  const operationsSection = [
    { shortcut: "+", description: "Aumentar quantidade do item" },
    { shortcut: "-", description: "Diminuir quantidade do item" },
    { shortcut: "DELETE", description: "Remover item do carrinho" },
    { shortcut: "Click", description: "Selecionar produto na lista ou no carrinho" },
  ];

  const paymentSection = [
    { shortcut: "F1", description: "Finalizar venda em dinheiro" },
    { shortcut: "F2", description: "Finalizar venda via PIX" },
    { shortcut: "F3", description: "Finalizar venda no cartão" },
    { shortcut: "F4", description: "Finalizar venda a prazo" },
    { shortcut: "F5", description: "Finalizar venda parcelado" },
  ];

  const customerSection = [
    { shortcut: "F7", description: "Buscar ou cadastrar cliente" },
    { shortcut: "F8", description: "Editar dados do cliente selecionado" },
    { shortcut: "ENTER", description: "Confirmar seleção de cliente" },
    { shortcut: "ESC", description: "Cancelar busca de cliente" },
  ];

  const cashSection = [
    { shortcut: "F9", description: "Abrir/Fechar caixa" },
    { shortcut: "F10", description: "Sangria (retirada de valores)" },
    { shortcut: "F11", description: "Suprimento (adição de valores)" },
    { shortcut: "F12", description: "Abrir calculadora" },
  ];

 return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] max-w-4xl max-h-[80vh] p-0">
        <DialogHeader className="flex flex-row items-center justify-between border-b p-4 pb-2">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <HelpCircle className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold">Instruções do PDV</DialogTitle>
              <DialogDescription className="text-xs text-gray-600">
                Guia completo de atalhos e funções do Ponto de Venda
              </DialogDescription>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        <ScrollArea className="flex-1 p-4">
          <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {/* Operações Básicas */}
            <Card className="shadow-sm border">
              <CardContent className="p-3">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Keyboard className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">📋 Operações Básicas</h3>
                </div>
                <div className="space-y-2">
                  {basicSection.map((item, index) => (
                    <ShortcutCard key={index} shortcut={item.shortcut} description={item.description} />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Gestão de Itens */}
            <Card className="shadow-sm border">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Package className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">🛒 Gestão de Itens</h3>
                </div>
                <div className="space-y-2">
                  {operationsSection.map((item, index) => (
                    <ShortcutCard key={index} shortcut={item.shortcut} description={item.description} />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Métodos de Pagamento */}
            <Card className="shadow-sm border">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <CreditCard className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">💳 Métodos de Pagamento</h3>
                </div>
                <div className="space-y-2">
                  {paymentSection.map((item, index) => (
                    <ShortcutCard key={index} shortcut={item.shortcut} description={item.description} />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Cliente */}
            <Card className="shadow-sm border">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">👤 Cliente</h3>
                </div>
                <div className="space-y-2">
                  {customerSection.map((item, index) => (
                    <ShortcutCard key={index} shortcut={item.shortcut} description={item.description} />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Operações de Caixa */}
            <Card className="shadow-sm border">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <DollarSign className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900">🏪 Operações de Caixa</h3>
                </div>
                <div className="space-y-2">
                  {cashSection.map((item, index) => (
                    <ShortcutCard key={index} shortcut={item.shortcut} description={item.description} />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Informações Adicionais */}
            <Card className="shadow-sm border md:col-span-2 lg:col-span-3">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-gray-50 rounded-lg">
                    <Search className="h-5 w-5 text-gray-500 mt-0.5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-2">📖 Informações Importantes</h4>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <h5 className="font-semibold text-sm mb-2 text-gray-700">💡 Dicas Rápidas</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>Autocomplete:</strong> Busca funciona com palavras parciais</li>
                          <li>• <strong>Quantidade:</strong> Padrão = 1, alterável antes de adicionar</li>
                          <li>• <strong>Unidades:</strong> UN, CX, PC, JG, KT, M, KG disponíveis</li>
                          <li>• <strong>Estoque:</strong> Sem estoque = vermelho, baixo = laranja</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-semibold text-sm mb-2 text-gray-700">⚡ Atalhos Especiais</h5>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• <strong>CTRL + Z:</strong> Desfazer última ação</li>
                          <li>• <strong>CTRL + L:</strong> Limpar carrinho completo</li>
                          <li>• <strong>ESC + ESC:</strong> Cancelar operação atual</li>
                          <li>• <strong>F12:</strong> Abrir calculadora (modal)</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}