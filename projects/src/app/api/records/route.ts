import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface RecordPayload {
  teacher_name: string;
  semester: string;
  record_type: string;
  competition_name?: string;
  award_level?: string;
  award_rank?: string;
  student_name?: string;
  student_class?: string;
  award_date?: string;
  notes?: string;
}

// GET: query records by teacher_name (and optionally semester/record_type)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const teacherName = searchParams.get('teacher_name');
    const semester = searchParams.get('semester');
    const recordType = searchParams.get('record_type');

    if (!teacherName) {
      return NextResponse.json({ error: '缺少教师姓名参数' }, { status: 400 });
    }

    const client = getSupabaseClient();
    let query = client
      .from('achievement_records')
      .select('*')
      .eq('teacher_name', teacherName)
      .order('created_at', { ascending: false });

    if (semester) {
      query = query.eq('semester', semester);
    }
    if (recordType) {
      query = query.eq('record_type', recordType);
    }

    const { data, error } = await query;
    if (error) throw new Error(`查询失败: ${error.message}`);

    return NextResponse.json({ data: data || [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : '查询异常';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST: create a new record
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RecordPayload;

    if (!body.teacher_name || !body.semester || !body.record_type) {
      return NextResponse.json(
        { error: '缺少必填字段: teacher_name, semester, record_type' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('achievement_records')
      .insert({
        teacher_name: body.teacher_name,
        semester: body.semester,
        record_type: body.record_type,
        competition_name: body.competition_name || null,
        award_level: body.award_level || null,
        award_rank: body.award_rank || null,
        student_name: body.student_name || null,
        student_class: body.student_class || null,
        award_date: body.award_date || null,
        notes: body.notes || null,
      })
      .select();

    if (error) throw new Error(`插入失败: ${error.message}`);

    return NextResponse.json({ data: data?.[0] || null });
  } catch (err) {
    const message = err instanceof Error ? err.message : '插入异常';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PUT: update an existing record
export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as RecordPayload & { id: string };

    if (!body.id) {
      return NextResponse.json({ error: '缺少记录 ID' }, { status: 400 });
    }

    const client = getSupabaseClient();
    const { data, error } = await client
      .from('achievement_records')
      .update({
        teacher_name: body.teacher_name,
        semester: body.semester,
        record_type: body.record_type,
        competition_name: body.competition_name || null,
        award_level: body.award_level || null,
        award_rank: body.award_rank || null,
        student_name: body.student_name || null,
        student_class: body.student_class || null,
        award_date: body.award_date || null,
        notes: body.notes || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', body.id)
      .select();

    if (error) throw new Error(`更新失败: ${error.message}`);

    return NextResponse.json({ data: data?.[0] || null });
  } catch (err) {
    const message = err instanceof Error ? err.message : '更新异常';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE: delete a record by id
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: '缺少记录 ID' }, { status: 400 });
    }

    const client = getSupabaseClient();
    const { error } = await client
      .from('achievement_records')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`删除失败: ${error.message}`);

    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : '删除异常';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
