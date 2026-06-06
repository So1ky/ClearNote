import { Suspense } from "react";
import { ClearNoteApp } from "@/frontend/components/ClearNoteApp";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-background text-muted">
          불러오는 중…
        </div>
      }
    >
      <ClearNoteApp />
    </Suspense>
  );
}
