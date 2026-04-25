import { listChampions } from "../lib/api";
import { useAsync } from "../lib/useAsync";

export default function GuidesPage() {
  const { data, loading, error } = useAsync(() => listChampions(), []);

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Guias</h1>
        <p className="text-muted-foreground">Lista de guias sincronizada com a API do SoledGG.</p>
      </header>

      {loading && <p className="text-sm text-muted-foreground">Carregando…</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {data && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {data.data.items.map((c) => (
            <article key={c.id} className="rounded-lg border bg-muted/30 p-4">
              <h3 className="font-semibold">{c.name}</h3>
              <p className="text-xs uppercase text-muted-foreground">{c.primaryRole}</p>
            </article>
          ))}
          {data.data.items.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum campeão cadastrado.</p>
          )}
        </div>
      )}
    </section>
  );
}

