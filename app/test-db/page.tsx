// TEMPORARY test page for Step 2: proves the site can read from Supabase.
// Open /test-db. Delete this file before merging Step 2.
import { createClient } from "@/lib/supabase/server";

// Shape of one row in the temporary connection_test table
type ConnectionTestRow = {
  id: number;
  message: string;
  created_at: string;
};

export default async function TestDbPage() {
  const supabase = await createClient();

  // Same as SQL: select id, message, created_at from connection_test
  const { data, error } = await supabase
    .from("connection_test")
    .select("id, message, created_at")
    .returns<ConnectionTestRow[]>();

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-3xl mb-6">Supabase connection test</h1>

      {error && (
        <div className="text-red-700">
          <p className="font-bold">❌ Could not read from Supabase</p>
          <p>{error.message}</p>
        </div>
      )}

      {!error && data && data.length === 0 && (
        <p>⚠️ Connected, but the table is empty (or RLS is blocking reads).</p>
      )}

      {!error && data && data.length > 0 && (
        <div className="text-green-700">
          <p className="font-bold mb-2">✅ Connected! Rows from connection_test:</p>
          <ul className="list-disc pl-6">
            {data.map((row) => (
              <li key={row.id}>
                {row.message} (created {new Date(row.created_at).toLocaleString()})
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
