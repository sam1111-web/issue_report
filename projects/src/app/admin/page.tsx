'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Download, ArrowLeft, Lock, FileSpreadsheet, Search } from 'lucide-react';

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

const ADMIN_PASSWORD = 'admin2025';

export default function AdminPage() {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [records, setRecords] = useState<AchievementRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterSemester, setFilterSemester] = useState<string>('all');
  const [searchName, setSearchName] = useState('');

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterSemester !== 'all') params.set('semester', filterSemester);

      const res = await fetch(`/api/admin/records?${params.toString()}`);
      const json = await res.json();
      if (json.data) {
        setRecords(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch records:', err);
    } finally {
      setLoading(false);
    }
  }, [filterSemester]);

  useEffect(() => {
    if (authenticated) {
      fetchRecords();
    }
  }, [authenticated, fetchRecords]);

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setPasswordError('');
    } else {
      setPasswordError('密码错误，请重新输入');
    }
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams();
      if (filterSemester !== 'all') params.set('semester', filterSemester);

      const res = await fetch(`/api/export?${params.toString()}`);
      if (!res.ok) throw new Error('导出失败');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `教师教学成绩统计${filterSemester !== 'all' ? '_' + filterSemester : ''}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
      alert('导出失败，请重试');
    }
  };

  const filteredRecords = searchName
    ? records.filter(r => r.teacher_name.includes(searchName))
    : records;

  const teacherNames = [...new Set(records.map(r => r.teacher_name))];
  const competitionCount = records.filter(r => r.record_type === 'teaching_competition').length;
  const studentAwardCount = records.filter(r => r.record_type === 'student_award').length;

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-indigo-100 flex items-center justify-center p-4">
        {/* Decorative blobs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        <Card className="w-full max-w-sm shadow-xl shadow-blue-500/10 border-0 rounded-2xl bg-white/80 backdrop-blur-sm animate-[fadeInUp_0.5s_ease-out] relative z-10">
          <CardHeader className="text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-100 mx-auto mb-2">
              <Lock className="w-7 h-7 text-amber-600" />
            </div>
            <CardTitle>管理员验证</CardTitle>
            <CardDescription>请输入管理员密码以查看所有数据</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="password"
              placeholder="请输入管理员密码"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setPasswordError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="rounded-xl"
            />
            {passwordError && (
              <p className="text-sm text-red-500">{passwordError}</p>
            )}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => router.push('/')}>
                返回
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-xl shadow-md shadow-amber-500/20" onClick={handleLogin}>
                验证
              </Button>
            </div>
          </CardContent>
        </Card>
        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes fadeInDown {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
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

      <div className="bg-white/80 backdrop-blur-md border-b border-white/60 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Button variant="ghost" size="icon" onClick={() => router.push('/')} className="shrink-0 rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-800 truncate">管理员后台</h1>
              <p className="text-xs sm:text-sm text-slate-500 hidden sm:block">查看所有教师教学成绩统计</p>
            </div>
          </div>
          <Button onClick={handleExport} className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 rounded-xl shadow-md shadow-green-500/20 shrink-0" size="sm">
            <FileSpreadsheet className="w-4 h-4 sm:mr-1" />
            <span className="hidden sm:inline">导出 Excel</span>
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 relative z-10">
        <div className="grid grid-cols-3 gap-2 sm:gap-4 animate-[fadeInUp_0.4s_ease-out]">
          <Card className="border-0 shadow-lg shadow-blue-500/5 rounded-2xl bg-white/80 backdrop-blur-sm">
            <CardContent className="pt-3 pb-3 sm:pt-4 sm:pb-4">
              <div className="text-xs sm:text-sm text-slate-500">教师人数</div>
              <div className="text-xl sm:text-2xl font-bold text-slate-800">{teacherNames.length}</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg shadow-blue-500/5 rounded-2xl bg-white/80 backdrop-blur-sm">
            <CardContent className="pt-3 pb-3 sm:pt-4 sm:pb-4">
              <div className="text-xs sm:text-sm text-slate-500">教学比武</div>
              <div className="text-xl sm:text-2xl font-bold text-blue-600">{competitionCount}</div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg shadow-amber-500/5 rounded-2xl bg-white/80 backdrop-blur-sm">
            <CardContent className="pt-3 pb-3 sm:pt-4 sm:pb-4">
              <div className="text-xs sm:text-sm text-slate-500">辅导获奖</div>
              <div className="text-xl sm:text-2xl font-bold text-amber-600">{studentAwardCount}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-lg shadow-blue-500/5 rounded-2xl bg-white/80 backdrop-blur-sm animate-[fadeInUp_0.5s_ease-out]">
          <CardContent className="pt-4 pb-4">
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-3">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-sm text-slate-600 font-medium shrink-0">学期:</span>
                <Select value={filterSemester} onValueChange={setFilterSemester}>
                  <SelectTrigger className="w-full sm:w-[220px] rounded-xl">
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
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-sm text-slate-600 font-medium shrink-0">搜索:</span>
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="输入教师姓名"
                    value={searchName}
                    onChange={(e) => setSearchName(e.target.value)}
                    className="w-full sm:w-[180px] pl-9 rounded-xl"
                  />
                </div>
              </div>
              <div className="sm:ml-auto">
                <Badge variant="secondary" className="rounded-xl">
                  共 {filteredRecords.length} 条记录
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-blue-500/5 rounded-2xl bg-white/80 backdrop-blur-sm animate-[fadeInUp_0.6s_ease-out]">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Download className="w-4 h-4 text-slate-500" />
              全部记录明细
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-slate-500">加载中...</div>
            ) : filteredRecords.length === 0 ? (
              <div className="text-center py-8 text-slate-400">暂无记录数据</div>
            ) : (
              <>
                {/* Mobile: Card list view */}
                <div className="space-y-3 sm:hidden">
                  {filteredRecords.map(record => (
                    <div key={record.id} className="p-3 rounded-xl bg-gradient-to-br from-white to-blue-50/50 border border-blue-100/60 shadow-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-slate-800 text-sm">{record.teacher_name}</span>
                            <Badge
                              variant="outline"
                              className={record.record_type === 'teaching_competition'
                                ? 'text-blue-700 border-blue-200 bg-blue-50 text-xs rounded-lg'
                                : 'text-amber-700 border-amber-200 bg-amber-50 text-xs rounded-lg'
                              }
                            >
                              {record.record_type === 'teaching_competition' ? '教学比武' : '辅导获奖'}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-700 mt-1 truncate">{record.competition_name}</p>
                          <div className="flex items-center gap-2 flex-wrap mt-1 text-xs text-slate-500">
                            {record.award_level && <span>{record.award_level}</span>}
                            {record.award_rank && <span>{record.award_rank}</span>}
                            {record.student_name && <span>学生: {record.student_name}</span>}
                            {record.award_date && <span>{record.award_date}</span>}
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{record.semester}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop: Table view */}
                <div className="hidden sm:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[80px]">教师</TableHead>
                        <TableHead className="w-[100px]">类别</TableHead>
                        <TableHead>竞赛/活动名称</TableHead>
                        <TableHead className="w-[80px]">级别</TableHead>
                        <TableHead className="w-[80px]">等次</TableHead>
                        <TableHead className="w-[80px]">学生</TableHead>
                        <TableHead className="w-[100px]">班级</TableHead>
                        <TableHead className="w-[100px]">获奖时间</TableHead>
                        <TableHead className="w-[160px]">学期</TableHead>
                        <TableHead className="w-[120px]">备注</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRecords.map(record => (
                        <TableRow key={record.id}>
                          <TableCell className="font-medium">{record.teacher_name}</TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={record.record_type === 'teaching_competition'
                                ? 'text-blue-700 border-blue-200 bg-blue-50'
                                : 'text-amber-700 border-amber-200 bg-amber-50'
                              }
                            >
                              {record.record_type === 'teaching_competition' ? '教学比武' : '辅导获奖'}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-[200px] truncate">{record.competition_name}</TableCell>
                          <TableCell>{record.award_level || '-'}</TableCell>
                          <TableCell>{record.award_rank || '-'}</TableCell>
                          <TableCell>{record.student_name || '-'}</TableCell>
                          <TableCell>{record.student_class || '-'}</TableCell>
                          <TableCell>{record.award_date || '-'}</TableCell>
                          <TableCell className="text-xs text-slate-500">{record.semester}</TableCell>
                          <TableCell className="max-w-[120px] truncate text-xs text-slate-500">{record.notes || '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
