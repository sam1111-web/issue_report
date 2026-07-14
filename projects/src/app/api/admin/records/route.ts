import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET: query all records for admin (optionally filtered by semester)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const semester = searchParams.get('semester');
    const teacherName = searchParams.get('teacher_name');

    const client = getSupabaseClient();
    let query = client
      .from('achievement_records')
      .select('*')
      .order('teacher_name', { ascending: true })
      .order('created_at', { ascending: false });

    if (semester) {
      query = query.eq('semester', semester);
    }
    if (teacherName) {
      query = query.eq('teacher_name', teacherName);
    }

    const { data, error } = await query;
    if (error) throw new Error(`查询失败: ${error.message}`);

    return NextResponse.json({ data: data || [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : '查询异常';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
