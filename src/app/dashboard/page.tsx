import React, { Suspense } from "react";
import { StudentDashboardClient } from "@/components/dashboard/StudentDashboardClient";

export default function StudentDashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F5F7] dark:bg-[#070B14]" />}>
      <StudentDashboardClient />
    </Suspense>
  );
}
