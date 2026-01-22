import { NextRequest, NextResponse } from 'next/server';
import { initializeDatabase } from '@/lib/database/sqlite';
import { customers } from '@/lib/database/schema';
import { eq, like, asc, or } from 'drizzle-orm';

// GET /api/customers - Listar clientes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const db = await initializeDatabase();

    let result;

    // Aplicar busca se fornecida
    if (search) {
      result = await db
        .select()
        .from(customers)
        .where(
          or(
            like(customers.firstName, `%${search}%`),
            like(customers.lastName, `%${search}%`),
            like(customers.email, `%${search}%`)
          )
        )
        .orderBy(asc(customers.firstName))
        .limit(limit)
        .offset(offset);
    } else {
      result = await db
        .select()
        .from(customers)
        .orderBy(asc(customers.firstName))
        .limit(limit)
        .offset(offset);
    }

    return NextResponse.json({
      success: true,
      data: result,
      pagination: {
        limit,
        offset,
        count: result.length
      }
    });

  } catch (error) {
    console.error('Erro ao listar clientes:', error);
    return NextResponse.json(
      { error: 'Erro interno ao buscar clientes' },
      { status: 500 }
    );
  }
}

// POST /api/customers - Criar cliente
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validação básica
    if (!body.firstName || !body.lastName || !body.email) {
      return NextResponse.json(
        { error: 'Nome, sobrenome e email são obrigatórios' },
        { status: 400 }
      );
    }

    const db = await initializeDatabase();

    const result = await db.insert(customers).values({
      id: crypto.randomUUID(),
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone?.trim() || null,
      address: body.address?.trim() || null,
      cpf: body.cpf?.trim() || null,
      birthDate: body.birthDate || null,
      sex: body.sex || null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    return NextResponse.json({
      success: true,
      data: result[0],
      message: 'Cliente criado com sucesso'
    }, { status: 201 });

  } catch (error) {
    console.error('Erro ao criar cliente:', error);
    return NextResponse.json(
      { error: 'Erro interno ao criar cliente' },
      { status: 500 }
    );
  }
}