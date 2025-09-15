/*
  Warnings:

  - You are about to drop the column `planningDescription` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `planningTitle` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "planningDescription",
DROP COLUMN "planningTitle";
