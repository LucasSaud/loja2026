import { NextRequest, NextResponse } from 'next/server';
import { getCashService } from '@/lib/services/cash.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { employeeId, pin } = body;

    if (!employeeId || !pin) {
      return NextResponse.json(
        { error: 'employeeId e pin são obrigatórios' },
        { status: 400 }
      );
    }

    const cashService = getCashService();
    await cashService.verifyEmployeePin(employeeId, pin);

    return NextResponse.json({ success: true, message: 'PIN válido' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao verificar PIN';
    const isLockout = message.includes('bloqueada');
    const isInvalid = message.includes('incorreto');

    return NextResponse.json(
      { error: message },
      { status: isLockout ? 423 : isInvalid ? 401 : 500 }
    );
  }
}
