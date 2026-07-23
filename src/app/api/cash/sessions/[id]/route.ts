import { NextRequest, NextResponse } from 'next/server';
import { getCashService } from '@/lib/services/cash.service';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const cashService = getCashService();
    const report = await cashService.getSessionReport(id);

    return NextResponse.json({ success: true, data: report });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao buscar sessão';
    return NextResponse.json(
      { error: message },
      { status: message.includes('not found') ? 404 : 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const { action, cashInHand, notes } = body;

    if (action !== 'close') {
      return NextResponse.json(
        { error: 'Ação inválida. Use action: "close"' },
        { status: 400 }
      );
    }

    if (cashInHand === undefined) {
      return NextResponse.json(
        { error: 'cashInHand é obrigatório para fechar a sessão' },
        { status: 400 }
      );
    }

    const cashService = getCashService();
    const report = await cashService.closeSession(id, { cashInHand, notes });

    return NextResponse.json({ success: true, data: report });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao fechar sessão';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
