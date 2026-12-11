import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { coffeeProducts, Category } from '@/data/products';

// GET /api/products?category=hot
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') as Category | null;

  try {
    const supabase = createClient(await cookies());
    let query = supabase.from('products').select('*');
    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data: dbProducts, error } = await query;

    if (!error && dbProducts && dbProducts.length > 0) {
      return NextResponse.json({
        success: true,
        data: dbProducts,
        count: dbProducts.length,
        total: dbProducts.length,
        currency: 'INR',
        categories: ['all', 'hot', 'cold', 'specialty', 'indian', 'summer', 'food'],
        source: 'supabase',
      });
    }
  } catch {
    // Fallback to static products if Supabase table is not yet seeded
  }

  const data = category && category !== 'all'
    ? coffeeProducts.filter(p => p.category === category)
    : coffeeProducts;

  return NextResponse.json({
    success: true,
    data,
    count: data.length,
    total: coffeeProducts.length,
    currency: 'INR',
    categories: ['all', 'hot', 'cold', 'specialty', 'indian', 'summer', 'food'],
    source: 'static',
  });
}
