import { NextRequest, NextResponse } from 'next/server';
import { initializeDatabase } from '@/lib/database/sqlite';
import { employees } from '@/lib/database/schema';
import { eq, like, asc, or } from 'drizzle-orm';

// GET /api/employees - Listar funcionários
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
        .from(employees)
        .where(
          or(
            like(employees.firstName, `%${search}%`),
            like(employees.lastName, `%${search}%`),
            like(employees.email, `%${search}%`),
            like(employees.employeeCode, `%${search}%`)
          )
        )
        .orderBy(asc(employees.firstName))
        .limit(limit)
        .offset(offset);
    } else {
      result = await db
        .select()
        .from(employees)
        .orderBy(asc(employees.firstName))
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
    console.error('Erro ao listar funcionários:', error);
    return NextResponse.json(
      { error: 'Erro interno ao buscar funcionários' },
      { status: 500 }
    );
  }
}

// POST /api/employees - Criar funcionário
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validação básica
    if (!body.firstName || !body.lastName || !body.email || !body.role) {
      return NextResponse.json(
        { error: 'Nome, sobrenome, email e cargo são obrigatórios' },
        { status: 400 }
      );
    }

    const db = await initializeDatabase();

    const result = await db.insert(employees).values({
      id: crypto.randomUUID(),
      employeeCode: body.employeeCode || `EMP${Date.now().toString().slice(-6)}`,
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone?.trim() || null,
      address: body.address?.trim() || null,
      cpf: body.cpf?.trim() || null,
      role: body.role.trim(),
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    return NextResponse.json({
      success: true,
      data: result[0],
      message: 'Funcionário criado com sucesso'
    }, { status: 201 });

  } catch (error) {
    console.error('Erro ao criar funcionário:', error);
    return NextResponse.json(
      { error: 'Erro interno ao criar funcionário' },
      { status: 500 }
    );
  }
}