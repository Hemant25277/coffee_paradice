import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { coffeeProducts } from '@/data/products';

const SESSION_ID = 'default';

// GET /api/cart — return current cart
export async function GET() {
  try {
    const supabase = createClient(await cookies());
    const { data, error } = await supabase
      .from('cart_items')
      .select('*')
      .eq('session_id', SESSION_ID)
      .order('created_at', { ascending: true });

    if (error) throw error;

    const items = (data || []).map((row) => ({
      productId: row.product_id,
      name: row.name,
      price: row.price,
      priceValue: row.price_value,
      image: row.image,
      quantity: row.quantity,
    }));

    const total = items.reduce((s, i) => s + i.priceValue * i.quantity, 0);

    return NextResponse.json({
      success: true,
      data: items,
      itemCount: items.reduce((s, i) => s + i.quantity, 0),
      total,
      totalFormatted: `₹${total}`,
    });
  } catch {
    return NextResponse.json({
      success: true,
      data: [],
      itemCount: 0,
      total: 0,
      totalFormatted: '₹0',
    });
  }
}

// POST /api/cart — add item { productId, quantity? }
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { productId: string; quantity?: number };
    const { productId, quantity = 1 } = body;

    const product = coffeeProducts.find((p) => p.id === productId);
    if (!product) {
      return NextResponse.json({ success: false, message: 'Product not found' }, { status: 404 });
    }

    const supabase = createClient(await cookies());

    const { data: existing } = await supabase
      .from('cart_items')
      .select('*')
      .eq('session_id', SESSION_ID)
      .eq('product_id', productId)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('cart_items').insert({
        session_id: SESSION_ID,
        product_id: productId,
        name: product.name,
        price: product.price,
        price_value: product.priceValue,
        image: product.image,
        quantity,
      });
      if (error) throw error;
    }

    const { data: updated } = await supabase
      .from('cart_items')
      .select('*')
      .eq('session_id', SESSION_ID)
      .order('created_at', { ascending: true });

    const items = (updated || []).map((row) => ({
      productId: row.product_id,
      name: row.name,
      price: row.price,
      priceValue: row.price_value,
      image: row.image,
      quantity: row.quantity,
    }));

    const total = items.reduce((s, i) => s + i.priceValue * i.quantity, 0);

    return NextResponse.json({
      success: true,
      message: `${product.name} added to cart`,
      data: items,
      total,
      totalFormatted: `₹${total}`,
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request' }, { status: 400 });
  }
}

// DELETE /api/cart — clear cart
export async function DELETE() {
  try {
    const supabase = createClient(await cookies());
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('session_id', SESSION_ID);
    if (error) throw error;

    return NextResponse.json({ success: true, message: 'Cart cleared' });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to clear cart' }, { status: 500 });
  }
}
