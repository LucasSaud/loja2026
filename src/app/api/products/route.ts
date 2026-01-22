import { NextRequest, NextResponse } from 'next/server';
import { initializeDatabase } from '@/lib/database/sqlite';
import { products } from '@/lib/database/schema';
import { eq, like, asc, or } from 'drizzle-orm';
import { createProductSchema, productSearchSchema } from '@/lib/schemas/validation';

// GET /api/products - Listar produtos
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Validar parâmetros de busca com Zod
    const validationResult = productSearchSchema.safeParse({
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
        .from(products)
        .where(
          or(
            like(products.name, `%${searchTerm}%`),
            like(products.sku, `%${searchTerm}%`)
          )
        )
        .orderBy(asc(products.name))
        .limit(limit)
        .offset(offset);
    } else {
      result = await db
        .select()
        .from(products)
        .orderBy(asc(products.name))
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
    console.error('Erro ao listar produtos:', error);
    return NextResponse.json(
      { error: 'Erro interno ao buscar produtos' },
      { status: 500 }
    );
  }
}

// POST /api/products - Criar produto
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validar entrada com Zod
    const validationResult = createProductSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: validationResult.error.format() },
        { status: 400 }
      );
    }

    const validatedData = validationResult.data;

    const db = await initializeDatabase();

    const result = await db.insert(products).values({
      id: crypto.randomUUID(),
      name: validatedData.name.trim(),
      sku: validatedData.sku?.trim() || `PROD-${Date.now()}`,
      description: validatedData.description?.trim() || '',
      costPrice: validatedData.costPrice,
      salePrice: validatedData.salePrice,
      stock: validatedData.stock,
      minStock: validatedData.minStock,
      brand: validatedData.brand.trim(),
      gender: validatedData.gender,
      color: validatedData.color.trim(),
      size: validatedData.size.trim(),
      material: validatedData.material?.trim() || '',
      categoryId: '', // TODO: implementar categorias
      supplierId: '', // TODO: implementar suppliers lookup
      barcode: validatedData.barcode?.trim() || '',
      imageUrl: validatedData.imageUrl?.trim() || '',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    return NextResponse.json({
      success: true,
      data: result[0],
      message: 'Produto criado com sucesso'
    }, { status: 201 });

  } catch (error) {
    console.error('Erro ao criar produto:', error);
    return NextResponse.json(
      { error: 'Erro interno ao criar produto' },
      { status: 500 }
    );
  }
}