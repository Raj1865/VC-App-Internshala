import { useEffect, useMemo, useState } from "react";
import { Play, Search, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type SavedSearch = {
  id: number;
  name: string;
  query: string;
  sector: string;
  stage: string;
  country: string;
  resultCount?: number;
  savedAt: string;
};

const SAVED_KEY = "vc-saved-searches";

function safeReadSavedSearches(): SavedSearch[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedSearch[];
  } catch {
    return [];
  }
}

function safeWriteSavedSearches(next: SavedSearch[]) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(next));
}

const SavedSearches = () => {
  const navigate = useNavigate();
  const [saved, setSaved] = useState<SavedSearch[]>([]);

  useEffect(() => {
    setSaved(safeReadSavedSearches());
  }, []);

  const sorted = useMemo(() => {
    return [...saved].sort((a, b) => {
      const ta = Date.parse(a.savedAt || "");
      const tb = Date.parse(b.savedAt || "");
      if (!Number.isFinite(ta) || !Number.isFinite(tb)) return 0;
      return tb - ta;
    });
  }, [saved]);

  const deleteSaved = (id: number) => {
    setSaved((prev) => {
      const next = prev.filter((s) => s.id !== id);
      safeWriteSavedSearches(next);
      return next;
    });
  };

  const Chip = ({
    label,
    value,
    className,
  }: {
    label: string;
    value: string;
    className: string;
  }) => {
    if (!value || value === "all") return null;
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs border ${className}`}>
        <span className="font-mono text-[10px] uppercase tracking-widest opacity-70">{label}</span>
        <span className="truncate max-w-[180px]">{value}</span>
      </span>
    );
  };

  return (
    <div className="p-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground mb-1">Saved Searches</h1>
        <p className="text-sm text-muted-foreground">Your saved filters and search queries</p>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-10 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-secondary mb-3">
            <Search className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="text-sm text-muted-foreground">No saved searches yet.</div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sorted.map((s) => (
            <Card key={s.id} className="hover:border-primary/30 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="text-base truncate">{s.name || "Saved search"}</CardTitle>
                    <div className="text-xs text-muted-foreground mt-1">
                      Saved {s.savedAt ? new Date(s.savedAt).toLocaleString() : "—"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      onClick={() => navigate("/companies")}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Play className="w-4 h-4" />
                      Run
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteSaved(s.id)}
                      className="text-muted-foreground hover:text-destructive hover:bg-secondary"
                      aria-label="Delete saved search"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Chip
                    label="Query"
                    value={s.query}
                    className="bg-secondary/40 border-border text-secondary-foreground"
                  />
                  <Chip
                    label="Sector"
                    value={s.sector}
                    className="bg-accent/10 border-accent/30 text-accent-foreground"
                  />
                  <Chip
                    label="Stage"
                    value={s.stage}
                    className="bg-primary/10 border-primary/30 text-primary"
                  />
                  <Chip
                    label="Country"
                    value={s.country}
                    className="bg-warning/10 border-warning/30 text-warning"
                  />
                </div>

                {typeof s.resultCount === "number" ? (
                  <div className="text-xs text-muted-foreground font-mono">
                    {s.resultCount} results when saved
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedSearches;
