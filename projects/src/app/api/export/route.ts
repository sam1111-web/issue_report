import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import * as XLSX from 'xlsx';

// GET: export all records as Excel file
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const semester = searchParams.get('semester');

    const client = getSupabaseClient();
    let query = client
      .from('achievement_records')
      .select('*')
      .order('teacher_name', { ascending: true })
      .order('created_at', { ascending: false });

    if (semester) {
      query = query.eq('semester', semester);
    }

    const { data, error } = await query;
    if (error) throw new Error(`查询失败: ${error.message}`);

    const records = data || [];

    // Map records to export-friendly format
    const exportData = records.map((record: Record<string, unknown>, index: number) => ({
      '序号': index + 1,
      '教师姓名': record.teacher_name as string,
      '学期': record.semester as string,
      '类别': record.record_type === 'teaching_competition' ? '教学比武' : '辅导学生获奖',
      '竞赛/活动名称': record.competition_name as string || '',
      '获奖级别': record.award_level as string || '',
      '获奖等次': record.award_rank as string || '',
      '学生姓名': record.student_name as string || '',
      '学生班级': record.student_class as string || '',
      '获奖时间': record.award_date as string || '',
      '备注': record.notes as string || '',
    }));

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(exportData);

    // Set column widths
    ws['!cols'] = [
      { wch: 6 },   // 序号
      { wch: 12 },  // 教师姓名
      { wch: 18 },  // 学期
      { wch: 16 },  // 类别
      { wch: 30 },  // 竞赛/活动名称
      { wch: 12 },  // 获奖级别
      { wch: 12 },  // 获奖等次
      { wch: 12 },  // 学生姓名
      { wch: 12 },  // 学生班级
      { wch: 14 },  // 获奖时间
      { wch: 20 },  // 备注
    ];

    XLSX.utils.book_append_sheet(wb, ws, '成绩统计');

    // Generate buffer
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename=${encodeURIComponent(`教师教学成绩统计${semester ? '_' + semester : ''}.xlsx`)}`,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : '导出异常';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
