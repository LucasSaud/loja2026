import { NextRequest, NextResponse } from 'next/server';
import { initializeDatabase } from '@/lib/database/sqlite';
import { products } from '@/lib/database/schema';
import { eq, like, asc, or } from 'drizzle-orm';

// GET /api/products - Listar produtos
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
        .from(products)
        .where(
          or(
            like(products.name, `%${search}%`),
            like(products.sku, `%${search}%`)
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
    
    // Validação básica
    if (!body.name || !body.salePrice) {
      return NextResponse.json(
        { error: 'Nome e preço de venda são obrigatórios' },
        { status: 400 }
      );
    }

    const db = await initializeDatabase();
    
    const result = await db.insert(products).values({
      id: crypto.randomUUID(),
      name: body.name.trim(),
      sku: body.sku?.trim() || `PROD-${Date.now()}`,
      description: body.description?.trim() || '',
      costPrice: body.costPrice || body.salePrice * 0.7,
      salePrice: parseFloat(body.salePrice),
      stock: body.stock || 0,
      minStock: body.minStock || 5,
      brand: body.brand?.trim() || '',
      gender: body.gender || 'Unissex',
      color: body.color?.trim() || '',
      size: body.size?.trim() || '',
      material: body.material?.trim() || '',
      categoryId: body.category?.trim() || '',
      supplierId: body.supplierId?.trim() || '',
      barcode: body.barcode?.trim() || '',
      imageUrl: body.imageUrl?.trim() || '',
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