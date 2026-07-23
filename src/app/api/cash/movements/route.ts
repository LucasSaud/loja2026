import { NextRequest, NextResponse } from 'next/server';
import { getCashService } from '@/lib/services/cash.service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, type, paymentMethod, amount, referenceId, description } = body;

    if (!sessionId || !type || !amount || !description) {
      return NextResponse.json(
        { error: 'sessionId, type, amount e description são obrigatórios' },
        { status: 400 }
      );
    }

    const cashService = getCashService();
    const movement = await cashService.addMovement({
      sessionId,
      type,
      paymentMethod,
      amount,
      referenceId,
      description,
    });

    return NextResponse.json({ success: true, data: movement }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Erro ao criar movimentação';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
