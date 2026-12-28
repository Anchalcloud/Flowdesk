/*
  Warnings:

  - A unique constraint covering the columns `[createdById,idempotencyKey]` on the table `Request` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Request" ADD COLUMN     "idempotencyKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Request_createdById_idempotencyKey_key" ON "Request"("createdById", "idempotencyKey");
