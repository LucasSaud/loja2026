'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { SessionList } from './components/session-list';
import { SessionDetail } from './components/session-detail';

export default function CaixaPage() {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Controle de Caixa" />

      {selectedSessionId ? (
        <SessionDetail
          sessionId={selectedSessionId}
          onBack={() => setSelectedSessionId(null)}
        />
      ) : (
        <SessionList onSelectSession={setSelectedSessionId} />
      )}
    </div>
  );
}
