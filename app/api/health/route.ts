import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json({ error: 'Supabase URL or Service Role Key is missing.' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });

  try {
    const { data, error, count } = await supabase.from('inu-dashboard').select('*', { count: 'exact', head: true });
    if (error) {
      console.error('Supabase health query error:', error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    const total = count ?? data?.length ?? 0;
    return NextResponse.json({ totalCourses: total });
  } catch (err: any) {
    console.error('Health API exception:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
