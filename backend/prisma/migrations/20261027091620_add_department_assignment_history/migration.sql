-- CreateTable
CREATE TABLE "DepartmentAssignmentHistory" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "oldDepartmentId" TEXT,
    "newDepartmentId" TEXT NOT NULL,
    "changedById" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DepartmentAssignmentHistory_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "DepartmentAssignmentHistory" ADD CONSTRAINT "DepartmentAssignmentHistory_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "Request"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DepartmentAssignmentHistory" ADD CONSTRAINT "DepartmentAssignmentHistory_oldDepartmentId_fkey" FOREIGN KEY ("oldDepartmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DepartmentAssignmentHistory" ADD CONSTRAINT "DepartmentAssignmentHistory_newDepartmentId_fkey" FOREIGN KEY ("newDepartmentId") REFERENCES "Department"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DepartmentAssignmentHistory" ADD CONSTRAINT "DepartmentAssignmentHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
