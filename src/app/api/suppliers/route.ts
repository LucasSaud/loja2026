import { NextRequest, NextResponse } from 'next/server';
import { initializeDatabase } from '@/lib/database/sqlite';
import { suppliers } from '@/lib/database/schema';
import { eq, like, asc, or } from 'drizzle-orm';

// GET /api/suppliers - Listar fornecedores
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
        .from(suppliers)
        .where(
          or(
            like(suppliers.name, `%${search}%`),
            like(suppliers.email, `%${search}%`)
          )
        )
        .orderBy(asc(suppliers.name))
        .limit(limit)
        .offset(offset);
    } else {
      result = await db
        .select()
        .from(suppliers)
        .orderBy(asc(suppliers.name))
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
    console.error('Erro ao listar fornecedores:', error);
    return NextResponse.json(
      { error: 'Erro interno ao buscar fornecedores' },
      { status: 500 }
    );
  }
}

// POST /api/suppliers - Criar fornecedor
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validação básica
    if (!body.name || !body.email) {
      return NextResponse.json(
        { error: 'Nome e email são obrigatórios' },
        { status: 400 }
      );
    }

    const db = await initializeDatabase();

    const result = await db.insert(suppliers).values({
      id: crypto.randomUUID(),
      name: body.name.trim(),
      cnpj: body.cnpj?.trim() || null,
      contactName: body.contactName?.trim() || null,
      email: body.email.trim().toLowerCase(),
      phone: body.phone?.trim() || null,
      address: body.address?.trim() || null,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    return NextResponse.json({
      success: true,
      data: result[0],
      message: 'Fornecedor criado com sucesso'
    }, { status: 201 });

  } catch (error) {
    console.error('Erro ao criar fornecedor:', error);
    return NextResponse.json(
      { error: 'Erro interno ao criar fornecedor' },
      { status: 500 }
    );
  }
}