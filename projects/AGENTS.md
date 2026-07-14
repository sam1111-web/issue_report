# AGENTS.md

## 项目概览
教师教学成绩统计系统 - 用于统计教师教学比武和辅导学生获奖成绩，支持教师自助填写和管理员导出Excel。

## 技术栈
- Next.js 16 (App Router) + React 19 + TypeScript 5
- shadcn/ui 组件库
- Tailwind CSS 4
- Supabase (PostgreSQL) 数据库
- xlsx 库 (Excel导出)

## 目录结构
```
src/
├── app/
│   ├── page.tsx              # 首页 - 教师入口/管理员入口
│   ├── fill/page.tsx         # 教师填写页面
│   ├── admin/page.tsx        # 管理员后台
│   └── api/
│       ├── records/route.ts  # 教师记录 CRUD API
│       ├── admin/records/route.ts  # 管理员查询 API
│       └── export/route.ts   # Excel 导出 API
├── components/ui/            # shadcn/ui 组件
└── storage/database/
    ├── supabase-client.ts    # Supabase 客户端
    └── shared/schema.ts      # 数据库表定义
```

## 核心功能
1. 教师通过姓名进入个人页面，填写/编辑/删除自己的教学比武和辅导获奖记录
2. 每条记录包含：学期、类别、竞赛名称、获奖级别、获奖等次、学生信息(辅导类)、获奖时间、备注
3. 管理员通过密码验证进入后台，查看所有教师数据，支持按学期筛选和按姓名搜索
4. 管理员可导出Excel文件

## 数据库
- 表名：achievement_records
- 使用 Supabase service_role_key，RLS 场景 A (公开读写，后端绕过)

## 构建命令
- 开发：pnpm run dev
- 构建：pnpm run build
- 启动：pnpm run start
- 类型检查：pnpm run ts-check
- 代码检查：pnpm run lint
