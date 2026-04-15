-- AddColumn with temporary default
ALTER TABLE "Task" ADD COLUMN "weekStart" TEXT NOT NULL DEFAULT '';

-- Backfill existing rows: set weekStart to the Monday of the createdAt week
UPDATE "Task" SET "weekStart" = TO_CHAR(
  DATE("createdAt") - (((EXTRACT(DOW FROM "createdAt")::int + 6) % 7) || ' days')::interval,
  'YYYY-MM-DD'
);

-- Remove the default
ALTER TABLE "Task" ALTER COLUMN "weekStart" DROP DEFAULT;
