'use client';

import type { ReactNode } from 'react';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSidebar } from '@/components/ui/sidebar';

function MainLayoutContent({ children }: { children: ReactNode }) {
  const { state } = useSidebar();
  const isMobile = useIsMobile();

  return (
    <>
      <Sidebar>
        <AppSidebar />
      </Sidebar>
      <SidebarInset className="p-4 md:p-6 lg:p-8">
        {state === 'collapsed' && !isMobile && (
          <div className="absolute top-4 left-4 z-10">
            <SidebarTrigger className="md:flex" />
          </div>
        )}
        {children}
      </SidebarInset>
    </>
  );
}

export function MainLayout({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  return (
    <SidebarProvider
      defaultOpen={!isMobile}
      open={isMobile ? false : undefined}
    >
      <MainLayoutContent>{children}</MainLayoutContent>
    </SidebarProvider>
  );
}
