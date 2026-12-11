import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/utils/supabase/server';
import { reviews as staticReviews, Review } from '@/data/reviews';

// GET /api/reviews — return all reviews
export async function GET() {
  let dbReviews: Review[] = [];

  try {
    const supabase = createClient(await cookies());
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      dbReviews = data as Review[];
    }
  } catch {
    // Fallback to static reviews
  }

  const all = [...dbReviews, ...staticReviews];
  const avgRating = all.reduce((s, r) => s + r.rating, 0) / all.length;

  return NextResponse.json({
    success: true,
    data: all,
    count: all.length,
    averageRating: Math.round(avgRating * 10) / 10,
  });
}

// POST /api/reviews — submit a new review
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name: string;
      city: string;
      rating: number;
      text: string;
      drink: string;
    };

    const { name, city, rating, text, drink } = body;

    if (!name || !text || !rating) {
      return NextResponse.json(
        { success: false, message: 'Name, rating, and review text are required.' },
        { status: 400 }
      );
    }

    const review: Review = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      city: city?.trim() || 'India',
      avatar: '🙂',
      rating: Math.max(1, Math.min(5, Math.round(rating))),
      text: text.trim(),
      date: 'Just now',
      verified: false,
      drink: drink?.trim() || 'House Blend',
    };

    const supabase = createClient(await cookies());
    const { error } = await supabase.from('reviews').insert(review);
    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Thank you for your review! ☕',
      data: review,
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request' }, { status: 400 });
  }
}
