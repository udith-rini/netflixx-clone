# StateSync – Websites That Resume Themselves

StateSync captures and reconstructs a user's working state across devices, offline periods, browser closures, and unfinished workflows.

## Features Implemented
- **Auth & Local-First Mode (`AuthPage.jsx`)**: Email/password sign-in and sign-up via Supabase Auth, plus instant Local-First Demo Mode backed by IndexedDB.
- **Dashboard (`DashboardPage.jsx`)**: Workspace overview cards, search & sync status filters, pending outbound sync queue inspector, and quick actions.
- **Workspace Editor (`WorkspaceEditorPage.jsx`)**: Auto-captured editable title, category, description, interactive SVG telemetry charts (`TelemetryChart.jsx`), component selector/configuration, and resumable workflow step builder.
- **State History & Restore (`HistoryPage.jsx`)**: Versioned snapshot timeline with payload inspector and one-click restore (automatically creates a pre-restore safety backup).
- **Device Management (`DevicesPage.jsx`)**: Current browser fingerprint detection, device renaming, simulated device pairing, access revocation, and workspace hand-off tracking.
- **Recovery Summary (`RecoverySummaryPage.jsx`)**: Reload recovery diagnostics, restored UI/workflow breakdown, IndexedDB storage footprint, recovery event log, reload test trigger, and JSON export/import.
- **Conflict Resolution (`ConflictsPage.jsx`)**: Side-by-side Local vs Remote version comparison with diff highlighting and Keep Local, Accept Remote, or Custom Field-by-Field Merge strategies.

## Running Locally
```bash
cd statesync
npm install
npm run dev
```

## Optional Supabase Cloud Sync Setup
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Restart `npm run dev` and sign in with a Supabase account.
