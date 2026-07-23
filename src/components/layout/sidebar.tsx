'use client';

import React from 'react';
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import {
  Home,
  Users,
  BookUser,
  BarChart2,
  Settings,
  Calculator,
  Calendar,
  Truck,
  Shirt,
  Store,
  Receipt,
  Tags,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Tamanhos vindos de CSS vars (globals.css) — responsivos por altura de
// viewport para caber todos os itens em telas baixas (ex.: MacBook 11").
const ITEM_HEIGHT = 'var(--pdv-item-h)'; // hit-area + respiro
const TILE_SIZE = 'var(--pdv-tile)';     // tile 48x48 em telas normais
const ICON_SIZE = 'var(--pdv-icon)';     // desenho do ícone dentro do tile
const LOGO_SIZE = '56px';               // logo maior que os tiles de menu

type MenuItem = {
  href: string;
  label: string;
  icon: React.ElementType;
  grad: [string, string];
};

const menuItems: MenuItem[] = [
  { href: '/', label: 'Início', icon: Home, grad: ['#3B82F6', '#1D4ED8'] },
  { href: '/pdv', label: 'PDV', icon: Store, grad: ['#6366F1', '#4338CA'] },
  { href: '/vendas', label: 'Vendas', icon: Receipt, grad: ['#0EA5E9', '#0369A1'] },
  { href: '/produtos', label: 'Produtos', icon: Shirt, grad: ['#38BDF8', '#0284C7'] },
  { href: '/categorias', label: 'Categorias', icon: Tags, grad: ['#60A5FA', '#2563EB'] },
  { href: '/clientes', label: 'Clientes', icon: Users, grad: ['#818CF8', '#4F46E5'] },
  { href: '/funcionarios', label: 'Funcionários', icon: BookUser, grad: ['#7DD3FC', '#0284C7'] },
  { href: '/fornecedores', label: 'Fornecedores', icon: Truck, grad: ['#93C5FD', '#2563EB'] },
  { href: '/caixa', label: 'Caixa', icon: Calculator, grad: ['#10B981', '#059669'] },
  { href: '/relatorios', label: 'Relatórios', icon: BarChart2, grad: ['#A5B4FC', '#4F46E5'] },
  { href: '/configuracoes', label: 'Configurações', icon: Settings, grad: ['#CBD5E1', '#475569'] },
];

function radialGradient(a: string, b: string) {
  return `radial-gradient(120% 120% at 30% 20%, ${a} 0%, ${b} 55%, rgba(255,255,255,0.10) 100%)`;
}

export function AppSidebar() {
  const pathname = usePathname();
  const isPdvPage = pathname === '/pdv';

  if (isPdvPage) return null;

  return (
    <>
      {/* Sidebar tem 60px — evitar p-2 aqui (48 + 16 = 64). */}
      <SidebarHeader className="p-0">
        <div className="flex flex-col items-center gap-2 pt-2 pb-1">
          <div
            className="flex items-center justify-center rounded-2xl shadow-md"
            style={{
              width: LOGO_SIZE,
              height: LOGO_SIZE,
              backgroundImage: radialGradient('#0EA5E9', '#1D4ED8'),
            }}
            aria-label="Logo"
          >
            <Shirt className="text-white" style={{ width: '32px', height: '32px' }} />
          </div>
          <div className="w-8 h-px bg-blue-200" />
        </div>
      </SidebarHeader>

      <SidebarContent className="pt-1">
        <SidebarMenu className="py-2">
          {menuItems.map(({ href, label, icon: Icon, grad }) => {
            const isActive = pathname.startsWith(href) && (href !== '/' || pathname === '/');

            return (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={{ children: label, side: 'right', align: 'center' }}
                  className="justify-center"
                  style={{ height: ITEM_HEIGHT, width: '100%' }}
                >
                  <Link
                    href={href}
                    aria-label={label}
                    className="flex h-full w-full items-center justify-center"
                  >
                    <span
                      className={[
                        'flex items-center justify-center rounded-xl shadow-sm',
                        'transition-all duration-150',
                        'hover:brightness-110 hover:scale-[1.02]',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300',
                        isActive ? 'ring-2 ring-blue-300' : '',
                      ].join(' ')}
                      style={{
                        width: TILE_SIZE,
                        height: TILE_SIZE,
                        backgroundImage: radialGradient(grad[0], grad[1]),
                      }}
                    >
                      <Icon className="text-white" style={{ width: ICON_SIZE, height: ICON_SIZE }} />
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-0" />
    </>
  );
}
