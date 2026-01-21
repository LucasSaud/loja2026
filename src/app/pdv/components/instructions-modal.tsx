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
        { key: "F6", description: "Buscar produtos por código, nome ou código de barras" },
        { key: "ENTER", description: "Adicionar item selecionado ao carrinho" },
        { key: "ESC", description: "Limpar busca e cancelar operação atual" },
        { key: "TAB", description: "Navegar entre campos de quantidade e unidade" },
      ]
    },
    {
      title: "🛒 Gestão de Itens",
      icon: <Package className="h-5 w-5" />,
      items: [
        { key: "+", description: "Aumentar quantidade do item" },
        { key: "-", description: "Diminuir quantidade do item" },
        { key: "DELETE", description: "Remover item do carrinho (com item selecionado)" },
        { key: "Click", description: "Selecionar produto na lista ou no carrinho" },
      ]
    },
    {
      title: "💳 Métodos de Pagamento",
      icon: <CreditCard className="h-5 w-5" />,
      items: [
        { key: "F1 - DINHEIRO", description: "Finalizar venda em dinheiro" },
        { key: "F2 - PIX", description: "Finalizar venda via PIX" },
        { key: "F3 - CARTÃO", description: "Finalizar venda no cartão" },
        { key: "F4 - PRAZO", description: "Finalizar venda a prazo" },
        { key: "F5 - PARCELADO", description: "Finalizar venda parcelado" },
      ]
    },
    {
      title: "👤 Cliente",
      icon: <User className="h-5 w-5" />,
      items: [
        { key: "F7", description: "Buscar ou cadastrar cliente" },
        { key: "F8", description: "Editar dados do cliente selecionado" },
        { key: "ENTER", description: "Confirmar seleção de cliente" },
        { key: "ESC", description: "Cancelar busca de cliente" },
      ]
    },
    {
      title: "🏪 Operações de Caixa",
      icon: <DollarSign className="h-5 w-5" />,
      items: [
        { key: "F9", description: "Abrir/Fechar caixa" },
        { key: "F10", description: "Sangria (retirada de valores)" },
        { key: "F11", description: "Suprimento (adição de valores)" },
        { key: "F12", description: "Abrir calculadora" },
      ]
    },
    {
      title: "🔍 Pesquisa e Filtros",
      icon: <Search className="h-5 w-5" />,
      items: [
        { key: "DIGITAÇÃO", description: "Buscar enquanto digita (busca instantânea)" },
        { key: "CÓDIGO", description: "Digite código SKU para busca direta" },
        { key: "NOME", description: "Busca por nome do produto (parcial)" },
        { key: "CÓD. BARRAS", description: "Leitor de código de barras funciona automaticamente" },
      ]
    },
    {
      title: "💡 Dicas Rápidas",
      icon: <HelpCircle className="h-5 w-5" />,
      items: [
        { key: "AUTOCOMPLETE", description: "A busca funciona com palavras parciais" },
        { key: "QUANTIDADE", description: "Quantidade padrão = 1, pode ser alterada antes de adicionar" },
        { key: "UNIDADES", description: "UN, CX, PC, JG, KT, M, KG disponíveis" },
        { key: "ESTOQUE", description: "Produtos sem estoque aparecem em vermelho" },
      ]
    },
    {
      title: "⚡ Atalhos Especiais",
      icon: <Tag className="h-5 w-5" />,
      items: [
        { key: "CTRL + Z", description: "Desfazer última ação" },
        { key: "CTRL + L", description: "Limpar carrinho completo" },
        { key: "F1 + F1", description: "Abrir tela de instruções (esta)" },
        { key: "ESC + ESC", description: "Cancelar todas as operações e voltar ao inicio" },
      ]
    }
  ];

  const ShortcutCard = ({ key, description }: { key: string; description: string }) => (
    <div className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-50 transition-colors">
      <div className="flex-shrink-0">
        <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">
          {key}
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
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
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
                        key={item.key}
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