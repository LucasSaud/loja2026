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
  MousePointer, 
  DollarSign, 
  Package, 
  User, 
  CreditCard,
  Plus,
  Minus,
  Search,
  Tag,
  Calculator,
  FileText,
  HelpCircle
} from 'lucide-react';

interface InstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InstructionsModal({ isOpen, onClose }: InstructionsModalProps) {
  const instructionSections = [
    {
      title: "📋 Operações Básicas",
      icon: <Keyboard className="h-5 w-5" />,
      items: [
        { shortcut: "F6", description: "Buscar produtos por código, nome ou código de barras" },
        { shortcut: "ENTER", description: "Adicionar item selecionado ao carrinho" },
        { shortcut: "ESC", description: "Limpar busca e cancelar operação atual" },
        { shortcut: "TAB", description: "Navegar entre campos de quantidade e unidade" },
      ]
    },
    {
      title: "🛒 Gestão de Itens",
      icon: <Package className="h-5 w-5" />,
      items: [
        { shortcut: "+", description: "Aumentar quantidade do item" },
        { shortcut: "-", description: "Diminuir quantidade do item" },
        { shortcut: "DELETE", description: "Remover item do carrinho (com item selecionado)" },
        { shortcut: "Click", description: "Selecionar produto na lista ou no carrinho" },
      ]
    },
    {
      title: "💳 Métodos de Pagamento",
      icon: <CreditCard className="h-5 w-5" />,
      items: [
        { shortcut: "F1 - DINHEIRO", description: "Finalizar venda em dinheiro" },
        { shortcut: "F2 - PIX", description: "Finalizar venda via PIX" },
        { shortcut: "F3 - CARTÃO", description: "Finalizar venda no cartão" },
        { shortcut: "F4 - PRAZO", description: "Finalizar venda a prazo" },
        { shortcut: "F5 - PARCELADO", description: "Finalizar venda parcelado" },
      ]
    },
    {
      title: "👤 Cliente",
      icon: <User className="h-5 w-5" />,
      items: [
        { shortcut: "F7", description: "Buscar ou cadastrar cliente" },
        { shortcut: "F8", description: "Editar dados do cliente selecionado" },
        { shortcut: "ENTER", description: "Confirmar seleção de cliente" },
        { shortcut: "ESC", description: "Cancelar busca de cliente" },
      ]
    },
    {
      title: "🏪 Operações de Caixa",
      icon: <DollarSign className="h-5 w-5" />,
      items: [
        { shortcut: "F9", description: "Abrir/Fechar caixa" },
        { shortcut: "F10", description: "Sangria (retirada de valores)" },
        { shortcut: "F11", description: "Suprimento (adição de valores)" },
        { shortcut: "F12", description: "Abrir calculadora" },
      ]
    },
    {
      title: "🔍 Pesquisa e Filtros",
      icon: <Search className="h-5 w-5" />,
      items: [
        { shortcut: "DIGITAÇÃO", description: "Buscar enquanto digita (busca instantânea)" },
        { shortcut: "CÓDIGO", description: "Digite código SKU para busca direta" },
        { shortcut: "NOME", description: "Busca por nome do produto (parcial)" },
        { shortcut: "CÓD. BARRAS", description: "Leitor de código de barras funciona automaticamente" },
      ]
    },
    {
      title: "💡 Dicas Rápidas",
      icon: <HelpCircle className="h-5 w-5" />,
      items: [
        { shortcut: "AUTOCOMPLETE", description: "A busca funciona com palavras parciais" },
        { shortcut: "QUANTIDADE", description: "Quantidade padrão = 1, pode ser alterada antes de adicionar" },
        { shortcut: "UNIDADES", description: "UN, CX, PC, JG, KT, M, KG disponíveis" },
        { shortcut: "ESTOQUE", description: "Produtos sem estoque aparecem em vermelho" },
      ]
    },
    {
      title: "⚡ Atalhos Especiais",
      icon: <Tag className="h-5 w-5" />,
      items: [
        { shortcut: "CTRL + Z", description: "Desfazer última ação" },
        { shortcut: "CTRL + L", description: "Limpar carrinho completo" },
        { shortcut: "F1 + F1", description: "Abrir tela de instruções (esta)" },
        { shortcut: "ESC + ESC", description: "Cancelar todas as operações e voltar ao inicio" },
      ]
    }
  ];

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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <DialogHeader className="flex flex-row items-center justify-between border-b p-6 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <HelpCircle className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold">Instruções do PDV</DialogTitle>
              <DialogDescription className="text-sm text-gray-600">
                Guia completo de atalhos e funções do Ponto de Venda
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <ScrollArea className="flex-1 p-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {instructionSections.map((section, index) => (
              <Card key={index} className="shadow-sm border">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      {section.icon}
                    </div>
                    <h3 className="font-semibold text-gray-900">{section.title}</h3>
                  </div>
                  
                  <div className="space-y-2">
                    {section.items.map((item, itemIndex) => (
                      <ShortcutCard
                        key={`${index}-${itemIndex}`}
                        shortcut={item.shortcut}
                        description={item.description}
                      />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Footer com informações adicionais */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg border">
            <div className="flex items-start space-x-3">
              <FileText className="h-5 w-5 text-gray-500 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-2">📖 Informações Adicionais</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• <strong>Estoque Baixo:</strong> Produtos com menos de 10 unidades aparecem destacados em laranja</li>
                  <li>• <strong>Sem Estoque:</strong> Produtos zerados aparecem em vermelho e não podem ser vendidos</li>
                  <li>• <strong>Preços:</strong> O sistema usa configurações regionais (R$, vírgula decimal)</li>
                  <li>• <strong>Backup:</strong> Dados são salvos automaticamente a cada operação</li>
                  <li>• <strong>Offline:</strong> O sistema funciona offline e sincroniza quando online</li>
                </ul>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}