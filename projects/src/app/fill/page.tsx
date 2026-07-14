'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Award, Trophy, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface AchievementRecord {
  id: string;
  teacher_name: string;
  semester: string;
  record_type: string;
  competition_name: string | null;
  award_level: string | null;
  award_rank: string | null;
  student_name: string | null;
  student_class: string | null;
  award_date: string | null;
  notes: string | null;
  created_at: string;
}

const SEMESTER_OPTIONS = [
  '2025-2026秋期',
  '2025-2026春期',
];

const AWARD_LEVELS = ['国家级', '省级', '市级', '区/县级', '校级', '其他'];
const AWARD_RANKS = ['一等奖', '二等奖', '三等奖', '优秀奖', '特等奖', '金奖', '银奖', '铜奖', '其他'];

function FillPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const teacherName = searchParams.get('name') || '';

  const [records, setRecords] = useState<AchievementRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AchievementRecord | null>(null);
  const [filterSemester, setFilterSemester] = useState<string>('all');

  // Form state
  const [formSemester, setFormSemester] = useState('');
  const [formRecordType, setFormRecordType] = useState('teaching_competition');
  const [formCompetitionName, setFormCompetitionName] = useState('');
  const [formAwardLevel, setFormAwardLevel] = useState('');
  const [formAwardRank, setFormAwardRank] = useState('');
  const [formStudentName, setFormStudentName] = useState('');
  const [formStudentClass, setFormStudentClass] = useState('');
  const [formAwardDate, setFormAwardDate] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const fetchRecords = useCallback(async () => {
    if (!teacherName) return;
    try {
      const res = await fetch(`/api/records?teacher_name=${encodeURIComponent(teacherName)}`);
      const json = await res.json();
      if (json.data) {
        setRecords(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch records:', err);
    } finally {
      setLoading(false);
    }
  }, [teacherName]);

  useEffect(() => {
    if (teacherName) {
      fetchRecords();
    } else {
      router.push('/');
    }
  }, [teacherName, fetchRecords, router]);

  const resetForm = () => {
    setFormSemester('');
    setFormRecordType('teaching_competition');
    setFormCompetitionName('');
    setFormAwardLevel('');
    setFormAwardRank('');
    setFormStudentName('');
    setFormStudentClass('');
    setFormAwardDate('');
    setFormNotes('');
    setEditingRecord(null);
  };

  const openAddDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEditDialog = (record: AchievementRecord) => {
    setEditingRecord(record);
    setFormSemester(record.semester);
    setFormRecordType(record.record_type);
    setFormCompetitionName(record.competition_name || '');
    setFormAwardLevel(record.award_level || '');
    setFormAwardRank(record.award_rank || '');
    setFormStudentName(record.student_name || '');
    setFormStudentClass(record.student_class || '');
    setFormAwardDate(record.award_date || '');
    setFormNotes(record.notes || '');
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formSemester || !formCompetitionName) {
      alert('请填写学期和竞赛/活动名称');
      return;
    }

    const payload = {
      teacher_name: teacherName,
      semester: formSemester,
      record_type: formRecordType,
      competition_name: formCompetitionName,
      award_level: formAwardLevel || null,
      award_rank: formAwardRank || null,
      student_name: formStudentName || null,
      student_class: formStudentClass || null,
      award_date: formAwardDate || null,
      notes: formNotes || null,
    };

    try {
      if (editingRecord) {
        const res = await fetch('/api/records', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, id: editingRecord.id }),
        });
        const json = await res.json();
        if (json.error) throw new Error(json.error);
      } else {
        const res = await fetch('/api/records', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (json.error) throw new Error(json.error);
      }

      setDialogOpen(false);
      resetForm();
      fetchRecords();
    } catch (err) {
      const message = err instanceof Error ? err.message : '操作失败';
      alert(message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这条记录吗？')) return;

    try {
      const res = await fetch(`/api/records?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      fetchRecords();
    } catch (err) {
      const message = err instanceof Error ? err.message : '删除失败';
      alert(message);
    }
  };

  const filteredRecords = filterSemester === 'all'
    ? records
    : records.filter(r => r.semester === filterSemester);

  const competitionRecords = filteredRecords.filter(r => r.record_type === 'teaching_competition');
  const studentRecords = filteredRecords.filter(r => r.record_type === 'student_award');

  if (!teacherName) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">请先返回首页输入姓名</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-indigo-100">
      {/* Decorative blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-80 h-80 bg-blue-200/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-indigo-200/20 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-white/60 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Button variant="ghost" size="icon" onClick={() => router.push('/')} className="shrink-0 rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-800 truncate">{teacherName} 的成绩记录</h1>
              <p className="text-xs sm:text-sm text-slate-500 hidden sm:block">仅您本人可见，其他老师无法查看</p>
            </div>
          </div>
          <Button onClick={openAddDialog} className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 rounded-xl shadow-md shadow-blue-500/20 shrink-0" size="sm">
            <Plus className="w-4 h-4 sm:mr-1" />
            <span className="hidden sm:inline">添加记录</span>
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 relative z-10">
        {/* Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 animate-[fadeInUp_0.4s_ease-out]">
          <span className="text-sm text-slate-600 font-medium">学期筛选:</span>
          <Select value={filterSemester} onValueChange={setFilterSemester}>
            <SelectTrigger className="w-full sm:w-[240px] rounded-xl">
              <SelectValue placeholder="全部学期" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部学期</SelectItem>
              {SEMESTER_OPTIONS.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-500">加载中...</p>
          </div>
        ) : (
          <>
            {/* Teaching Competition Section */}
            <Card className="border-0 shadow-lg shadow-blue-500/5 rounded-2xl bg-white/80 backdrop-blur-sm animate-[fadeInUp_0.5s_ease-out_0.1s_both]">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Trophy className="w-4 h-4 text-blue-600" />
                  </div>
                  教学比武成绩
                  <Badge variant="secondary" className="ml-1 rounded-lg">{competitionRecords.length} 条</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {competitionRecords.length === 0 ? (
                  <p className="text-sm text-slate-400 py-4 text-center">暂无教学比武记录</p>
                ) : (
                  <div className="space-y-3">
                    {competitionRecords.map(record => (
                      <RecordCard
                        key={record.id}
                        record={record}
                        onEdit={() => openEditDialog(record)}
                        onDelete={() => handleDelete(record.id)}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Student Award Section */}
            <Card className="border-0 shadow-lg shadow-amber-500/5 rounded-2xl bg-white/80 backdrop-blur-sm animate-[fadeInUp_0.5s_ease-out_0.2s_both]">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
                    <Award className="w-4 h-4 text-amber-600" />
                  </div>
                  辅导学生获奖
                  <Badge variant="secondary" className="ml-1 rounded-lg">{studentRecords.length} 条</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {studentRecords.length === 0 ? (
                  <p className="text-sm text-slate-400 py-4 text-center">暂无辅导学生获奖记录</p>
                ) : (
                  <div className="space-y-3">
                    {studentRecords.map(record => (
                      <RecordCard
                        key={record.id}
                        record={record}
                        onEdit={() => openEditDialog(record)}
                        onDelete={() => handleDelete(record.id)}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto mx-4 sm:mx-0 rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editingRecord ? '编辑记录' : '添加新记录'}</DialogTitle>
            <DialogDescription>
              {editingRecord ? '修改以下记录信息' : '请填写教学成绩相关信息'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            {/* Record Type */}
            <div className="space-y-2">
              <Label>记录类别</Label>
              <Select value={formRecordType} onValueChange={setFormRecordType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="teaching_competition">教学比武</SelectItem>
                  <SelectItem value="student_award">辅导学生获奖</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Semester */}
            <div className="space-y-2">
              <Label>学期 <span className="text-red-500">*</span></Label>
              <Select value={formSemester} onValueChange={setFormSemester}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择学期" />
                </SelectTrigger>
                <SelectContent>
                  {SEMESTER_OPTIONS.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Competition Name */}
            <div className="space-y-2">
              <Label>竞赛/活动名称 <span className="text-red-500">*</span></Label>
              <Input
                placeholder="如: 校级教学比武、市级优质课评比"
                value={formCompetitionName}
                onChange={(e) => setFormCompetitionName(e.target.value)}
              />
            </div>

            {/* Award Level & Rank */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>获奖级别</Label>
                <Select value={formAwardLevel} onValueChange={setFormAwardLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {AWARD_LEVELS.map(l => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>获奖等次</Label>
                <Select value={formAwardRank} onValueChange={setFormAwardRank}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {AWARD_RANKS.map(r => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Student info (only for student_award) */}
            {formRecordType === 'student_award' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>学生姓名</Label>
                  <Input
                    placeholder="获奖学生姓名"
                    value={formStudentName}
                    onChange={(e) => setFormStudentName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>学生班级</Label>
                  <Input
                    placeholder="如: 三年级(1)班"
                    value={formStudentClass}
                    onChange={(e) => setFormStudentClass(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Award Date */}
            <div className="space-y-2">
              <Label>获奖时间</Label>
              <Input
                type="text"
                placeholder="如: 2024年12月"
                value={formAwardDate}
                onChange={(e) => setFormAwardDate(e.target.value)}
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>备注</Label>
              <Textarea
                placeholder="其他需要说明的信息"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                rows={2}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>
                取消
              </Button>
              <Button onClick={handleSubmit} className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 rounded-xl">
                {editingRecord ? '保存修改' : '提交'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default function FillPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 via-sky-50 to-indigo-100">
        <div className="text-slate-500">加载中...</div>
      </div>
    }>
      <FillPageContent />
    </Suspense>
  );
}

function RecordCard({
  record,
  onEdit,
  onDelete,
}: {
  record: AchievementRecord;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-start justify-between p-3 rounded-xl bg-white/60 border border-white/80 hover:border-blue-200 hover:shadow-sm transition-all duration-200">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-slate-800">{record.competition_name}</span>
          {record.award_level && (
            <Badge variant="outline" className="text-xs">{record.award_level}</Badge>
          )}
          {record.award_rank && (
            <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
              {record.award_rank}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
          <span>{record.semester}</span>
          {record.student_name && <span>学生: {record.student_name}</span>}
          {record.student_class && <span>{record.student_class}</span>}
          {record.award_date && <span>{record.award_date}</span>}
        </div>
        {record.notes && (
          <p className="text-sm text-slate-400 mt-1 truncate">{record.notes}</p>
        )}
      </div>
      <div className="flex items-center gap-1 ml-3 shrink-0">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
          <Pencil className="h-3.5 w-3.5 text-slate-500" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onDelete}>
          <Trash2 className="h-3.5 w-3.5 text-red-400" />
        </Button>
      </div>
    </div>
  );
}
