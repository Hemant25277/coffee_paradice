import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';

const SESSION_ID = 'default';

// POST /api/orders — place order from current cart with full checkout data
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      address?: string;
      city?: string;
      pincode?: string;
      paymentMethod?: string;
    };

    const supabase = createClient(await cookies());

    const { data: cartRows, error: cartError } = await supabase
      .from('cart_items')
      .select('*')
      .eq('session_id', SESSION_ID);

    if (cartError) throw cartError;

    if (!cartRows || cartRows.length === 0) {
      return NextResponse.json({ success: false, message: 'Cart is empty' }, { status: 400 });
    }

    const items = cartRows.map((row) => ({
      productId: row.product_id,
      name: row.name,
      price: row.price,
      priceValue: row.price_value,
      image: row.image,
      quantity: row.quantity,
    }));

    const total = items.reduce((s, i) => s + i.priceValue * i.quantity, 0);
    const orderId = `ORD-${Date.now()}`;

    const { data: insertedOrder, error: orderError } = await supabase
      .from('orders')
      .insert({
        id: orderId,
        items,
        total,
        status: 'confirmed',
        customer_name: body.name || 'Guest',
        customer_phone: body.phone || '',
        customer_email: body.email || '',
        customer_address: body.address || '',
        customer_city: body.city || '',
        customer_pincode: body.pincode || '',
        payment_method: body.paymentMethod || 'cod',
      })
      .select()
      .single();

    if (orderError) throw orderError;

    await supabase.from('cart_items').delete().eq('session_id', SESSION_ID);

    const order = {
      id: insertedOrder.id,
      items: insertedOrder.items,
      total: insertedOrder.total,
      status: insertedOrder.status,
      createdAt: insertedOrder.created_at,
      customer: {
        name: insertedOrder.customer_name,
        phone: insertedOrder.customer_phone,
        email: insertedOrder.customer_email,
        address: insertedOrder.customer_address,
        city: insertedOrder.customer_city,
        pincode: insertedOrder.customer_pincode,
      },
      paymentMethod: insertedOrder.payment_method,
    };

    return NextResponse.json({
      success: true,
      message: `Order placed successfully! Your order ID is ${order.id}`,
      data: order,
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to place order' }, { status: 500 });
  }
}

// GET /api/orders — return all orders (admin view)
export async function GET() {
  try {
    const supabase = createClient(await cookies());
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: data || [],
      count: (data || []).length,
    });
  } catch {
    return NextResponse.json({
      success: true,
      data: [],
      count: 0,
    });
  }
}
