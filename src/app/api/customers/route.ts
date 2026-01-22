import { NextRequest, NextResponse } from 'next/server';
import { initializeDatabase } from '@/lib/database/sqlite';
import { customers } from '@/lib/database/schema';
import { eq, like, asc, or } from 'drizzle-orm';
import { createCustomerSchema, customerSearchSchema } from '@/lib/schemas/validation';

// GET /api/customers - Listar clientes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Validar parâmetros de busca com Zod
    const validationResult = customerSearchSchema.safeParse({
      search: searchParams.get('search') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined,
    });

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Parâmetros inválidos', details: validationResult.error.format() },
        { status: 400 }
      );
    }

    const { search, limit, offset } = validationResult.data;

    const db = await initializeDatabase();

    let result;

    // Aplicar busca se fornecida (agora seguro com validação)
    if (search && search.trim()) {
      const searchTerm = search.trim();
      result = await db
        .select()
        .from(customers)
        .where(
          or(
            like(customers.firstName, `%${searchTerm}%`),
            like(customers.lastName, `%${searchTerm}%`),
            like(customers.email, `%${searchTerm}%`)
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

    // Validar entrada com Zod
    const validationResult = createCustomerSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: validationResult.error.format() },
        { status: 400 }
      );
    }

    const validatedData = validationResult.data;

    const db = await initializeDatabase();

    const result = await db.insert(customers).values({
      id: crypto.randomUUID(),
      firstName: validatedData.firstName.trim(),
      lastName: validatedData.lastName.trim(),
      email: validatedData.email.trim().toLowerCase(),
      phone: validatedData.phone?.trim() || null,
      address: validatedData.address?.trim() || null,
      cpf: validatedData.cpf?.trim() || null,
      birthDate: validatedData.birthDate || null,
      sex: validatedData.sex || null,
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