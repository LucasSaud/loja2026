import { NextRequest, NextResponse } from 'next/server';
import { getCashService } from '@/lib/services/cash.service';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const cashService = getCashService();
    const sessions = await cashService.getAllSessions(limit, offset);

    return NextResponse.json({ success: true, data: sessions });
  } catch (error) {
    console.error('Erro ao listar sessões:', error);
    return NextResponse.json(
      { error: 'Erro interno ao buscar sessões' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { employeeId, openingBalance } = body;

    if (!employeeId || openingBalance === undefined) {
      return NextResponse.json(
        { error: 'employeeId e openingBalance são obrigatórios' },
        { status: 400 }
      );
    }

    const cashService = getCashService();
    const session = await cashService.openSession({ employeeId, openingBalance });

    return NextResponse.json({ success: true, data: session }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao abrir sessão';
    const isConflict = message.includes('já possui') || message.includes('já está fechada');

    return NextResponse.json(
      { error: message },
      { status: isConflict ? 409 : 500 }
    );
  }
}
