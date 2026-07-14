'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, ShieldCheck, ArrowRight, Settings } from 'lucide-react';

export default function HomePage() {
  const [teacherName, setTeacherName] = useState('');
  const router = useRouter();

  const handleTeacherLogin = () => {
    if (teacherName.trim()) {
      router.push(`/fill?name=${encodeURIComponent(teacherName.trim())}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTeacherLogin();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-indigo-100 flex items-center justify-center p-4">
      {/* Decorative blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-100/20 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg space-y-6 relative z-10">
        {/* Header */}
        <div className="text-center space-y-3 animate-[fadeInDown_0.6s_ease-out]">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25 mb-2">
            <GraduationCap className="w-10 h-10" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
            教师教学成绩统计
          </h1>
          <p className="text-sm sm:text-base text-slate-500">教学比武与辅导学生获奖成绩管理系统</p>
        </div>

        {/* Teacher Entry */}
        <Card className="shadow-xl shadow-blue-500/10 border-0 rounded-2xl backdrop-blur-sm bg-white/80 animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-blue-600" />
              </div>
              教师填写入口
            </CardTitle>
            <CardDescription>
              输入您的姓名，填写和查看您的教学成绩记录
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                placeholder="请输入您的姓名"
                value={teacherName}
                onChange={(e) => setTeacherName(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 rounded-xl"
              />
              <Button
                onClick={handleTeacherLogin}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 rounded-xl shadow-md shadow-blue-500/20 transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/30"
              >
                进入
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Admin Entry - Simplified */}
        <div className="flex justify-center animate-[fadeInUp_0.6s_ease-out_0.2s_both]">
          <button
            onClick={() => router.push('/admin')}
            className="group flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/60 backdrop-blur-sm border border-white/80 shadow-sm hover:shadow-md hover:bg-white/90 transition-all duration-300 hover:-translate-y-0.5"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center group-hover:from-amber-200 group-hover:to-orange-200 transition-colors duration-300">
              <Settings className="w-4 h-4 text-amber-600" />
            </div>
            <span className="text-sm font-medium text-slate-600 group-hover:text-slate-800 transition-colors">管理员入口</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all duration-300" />
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 animate-[fadeIn_0.6s_ease-out_0.3s_both]">
          每学期统计一次，请确保信息准确完整
        </p>
      </div>

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
