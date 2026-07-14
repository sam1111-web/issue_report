import { pgTable, serial, timestamp, varchar, text, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const achievementRecords = pgTable(
  "achievement_records",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    teacher_name: varchar("teacher_name", { length: 50 }).notNull(),
    semester: varchar("semester", { length: 30 }).notNull(),
    record_type: varchar("record_type", { length: 30 }).notNull(),
    competition_name: varchar("competition_name", { length: 200 }),
    award_level: varchar("award_level", { length: 50 }),
    award_rank: varchar("award_rank", { length: 50 }),
    student_name: varchar("student_name", { length: 50 }),
    student_class: varchar("student_class", { length: 50 }),
    award_date: varchar("award_date", { length: 20 }),
    notes: text("notes"),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("achievement_records_teacher_name_idx").on(table.teacher_name),
    index("achievement_records_semester_idx").on(table.semester),
    index("achievement_records_record_type_idx").on(table.record_type),
  ]
);
