import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ college: string }> }
) {
  const resolvedParams = await params;
  const collegeParam = resolvedParams?.college;
  const decodedCollege = collegeParam ? decodeURIComponent(collegeParam) : null;

  const { searchParams } = new URL(request.url);
  const college = decodedCollege || searchParams.get('college');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!supabaseUrl || !supabaseServiceKey) {
    return NextResponse.json({ error: 'Supabase URL or Service Role Key is missing in environment variables.' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });

  try {
    let query = supabase.from('inu-dashboard').select('*');

    if (college) {
      if (college === '기초교육원') {
        // Only include records where 대학(원) is 기초교육원
        query = query.eq('대학(원)', '기초교육원');
      } else {
        query = query.eq('대학(원)', college);
      }
    }

    const { data, error } = await query;
    if (error) {
      console.error('Supabase query error:', error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(data || []);
  } catch (err: any) {
    console.error('API exception:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

