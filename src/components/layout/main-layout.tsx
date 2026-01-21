'use client';

import type { ReactNode } from 'react';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';

export function MainLayout({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  return (
    <SidebarProvider
      defaultOpen={!isMobile}
      open={isMobile ? false : undefined}
    >
      <Sidebar>
        <AppSidebar />
      </Sidebar>
      <SidebarInset className="p-4 md:p-6 lg:p-8">
        <div className="flex items-center gap-2 mb-4 md:mb-0 md:absolute md:top-4 md:left-4 z-10">
          <SidebarTrigger className="hidden md:flex" />
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
