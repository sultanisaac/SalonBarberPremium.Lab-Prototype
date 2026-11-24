// src/app/admin/settings/page.tsx
export const dynamic = "force-dynamic";

import { SettingsClient } from "./SettingsClient";

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-display text-gold mb-2">System & Audio Settings</h1>
        <p className="text-muted text-sm">
          Configure notification chimes, custom sound uploads, security PIN, and brand parameters.
        </p>
      </div>

      <SettingsClient />
    </div>
  );
}

