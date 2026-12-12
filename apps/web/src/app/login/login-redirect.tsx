"use client";

import { useEffect } from "react";

/** ログイン済みになったらホームへ移動する */
export function LoginRedirect() {
  useEffect(() => {
    window.location.replace("/");
  }, []);

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <p className="text-gray-500">ホームへ移動しています...</p>
    </div>
  );
}
