import { listSoloMatchupGuides } from "../lib/api";
import { useAsync } from "../lib/useAsync";

export default function SoloLanePage() {
  const { data, loading, error } = useAsync(() => listSoloMatchupGuides(), []);

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Solo Lane</h1>
        <p className="text-muted-foreground">Confrontos 1x1 (top, mid, jungle, ADC).</p>
      </header>

      {loading && <p className="text-sm text-muted-foreground">Carregando…</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {data && data.data.items.length === 0 && (
        <p className="rounded-md border border-dashed p-6 text-sm text-muted-foreground">
          Nenhum guia publicado ainda.
        </p>
      )}

      {data && data.data.items.length > 0 && (
        <ul className="grid gap-3 md:grid-cols-2">
          {data.data.items.map((g) => (
            <li key={g.id} className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase text-muted-foreground">{g.role}</span>
                <span className="text-xs text-muted-foreground">v{g.version} · {g.patch}</span>
              </div>
              <p className="mt-2 font-medium">Dificuldade {g.difficulty}/5</p>
              <p className="text-xs text-muted-foreground">Status: {g.status}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

