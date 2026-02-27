import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  ExternalLink,
  Globe,
  Loader2,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import {
  companies,
  formatRaised,
  getScoreBg,
  getScoreColor,
  getStageBg,
} from "@/data/companies";

type CompanyLists = Record<string, string[]>;
const LISTS_KEY = "vc-company-lists";

type EnrichSignalType = "positive" | "negative" | "neutral";

type EnrichSignal = {
  type: EnrichSignalType;
  label: string;
  detail: string;
};

type EnrichResult = {
  summary: string;
  what_they_do: string[];
  signals: EnrichSignal[];
  keywords: string[];
  thesis_fit: string;
  sources: string[];
  fetched_at?: string;
};

function safeReadLists(): CompanyLists {
  try {
    const raw = localStorage.getItem(LISTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as CompanyLists;
  } catch {
    return {};
  }
}

function safeWriteLists(next: CompanyLists) {
  localStorage.setItem(LISTS_KEY, JSON.stringify(next));
}

const CompanyDetail = () => {
  const { id } = useParams();
  const company = companies.find((c) => c.id === id);

  const [enrichData, setEnrichData] = useState<EnrichResult | null>(null);
  const [enrichLoading, setEnrichLoading] = useState(false);
  const [enrichError, setEnrichError] = useState<string | null>(null);

  const [listsOpen, setListsOpen] = useState(false);
  const [listNames, setListNames] = useState<string[]>([]);
  const [newListName, setNewListName] = useState("");

  const [noteDraft, setNoteDraft] = useState("");
  const [notes, setNotes] = useState<Array<{ id: number; text: string; createdAt: string }>>([]);

  useEffect(() => {
    // Load lists on mount; keep client-only (localStorage).
    const lists = safeReadLists();
    setListNames(Object.keys(lists).sort((a, b) => a.localeCompare(b)));
  }, []);

  const listsForCompany = useMemo(() => {
    if (!company) return new Set<string>();
    const lists = safeReadLists();
    const inLists: string[] = [];
    for (const name of listNames) {
      const ids = lists[name];
      if (Array.isArray(ids) && ids.includes(company.id)) inLists.push(name);
    }
    return new Set(inLists);
  }, [company, listNames]);

  if (!company) {
    return (
      <div className="p-6 animate-fade-in">
        <Link to="/companies" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <p className="text-muted-foreground">Company not found.</p>
      </div>
    );
  }

  const logoInitial = (company.name?.trim()?.[0] ?? "C").toUpperCase();

  const addCompanyToList = (listName: string) => {
    const name = listName.trim();
    if (!name) return;
    const current = safeReadLists();
    const prev = Array.isArray(current[name]) ? current[name] : [];
    const nextIds = prev.includes(company.id) ? prev : [...prev, company.id];
    safeWriteLists({ ...current, [name]: nextIds });
    setListNames(Object.keys({ ...current, [name]: nextIds }).sort((a, b) => a.localeCompare(b)));
  };

  const createListAndAdd = () => {
    const name = newListName.trim();
    if (!name) return;
    addCompanyToList(name);
    setNewListName("");
  };

  async function handleEnrich() {
    if (!company || enrichLoading) return;
    setEnrichLoading(true);
    setEnrichError(null);
    try {
      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company }),
      });
      if (!res.ok) {
        let message = "Enrichment failed";
        try {
          const err = (await res.json()) as { error?: string };
          if (err?.error) message = err.error;
        } catch {
          // ignore parse errors
        }
        throw new Error(message);
      }
      const data = (await res.json()) as EnrichResult;
      const withMeta: EnrichResult = {
        ...data,
        fetched_at: data.fetched_at ?? new Date().toISOString(),
      };
      setEnrichData(withMeta);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message || "Enrichment failed. Please try again."
          : "Enrichment failed. Please try again.";
      setEnrichError(message);
    } finally {
      setEnrichLoading(false);
    }
  }

  const addNote = () => {
    const text = noteDraft.trim();
    if (!text) return;
    const createdAt = new Date().toISOString();
    setNotes((prev) => [{ id: Date.now(), text, createdAt }, ...prev]);
    setNoteDraft("");
  };

  return (
    <div className="p-6 animate-fade-in max-w-5xl">
      <Link to="/companies" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      {/* Header card */}
      <Card className="mb-6 overflow-hidden">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/25 to-accent/20 border border-border flex items-center justify-center shrink-0">
                  <span className="font-mono font-semibold text-primary">{logoInitial}</span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-semibold text-foreground truncate">{company.name}</h1>
                    <span className={`stage-badge ${getStageBg(company.stage)}`}>{company.stage}</span>
                    <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md font-mono text-xs font-semibold border ${getScoreColor(company.score)} ${getScoreBg(company.score)}`}>
                      Score {company.score}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground mt-2 max-w-3xl">{company.description}</p>

                  <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      { icon: Globe, label: "HQ", value: company.hq },
                      { icon: Calendar, label: "Founded", value: String(company.founded) },
                      { icon: Users, label: "Employees", value: company.employees },
                      { icon: TrendingUp, label: "Raised", value: formatRaised(company.raised) },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label} className="rounded-lg border border-border bg-secondary/40 px-3 py-2">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-muted-foreground" />
                          <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{label}</span>
                        </div>
                        <div className="mt-1 text-sm font-medium text-foreground">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-start sm:items-end gap-3 shrink-0">
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="font-mono">{company.website.replace(/^https?:\/\//, "")}</span>
                </a>
                <Badge variant="secondary" className="font-mono text-xs inline-flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5" />
                  {company.sector}
                </Badge>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {company.tags.map((tag) => (
                <span key={tag} className="px-2.5 py-1 bg-secondary rounded-full text-xs text-secondary-foreground border border-border">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Two-column grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-mono uppercase tracking-widest text-muted-foreground">Raw Signals</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {company.signals.slice(0, 3).map((signal) => (
                <li key={signal} className="flex items-start gap-3">
                  <span className="mt-2 w-2 h-2 rounded-full bg-primary shrink-0" />
                  <span className="text-sm text-foreground">{signal}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-mono uppercase tracking-widest text-muted-foreground">Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button
              onClick={handleEnrich}
              disabled={enrichLoading}
              className="w-full justify-center bg-gradient-to-r from-primary to-violet-500 text-primary-foreground hover:opacity-95"
            >
              {enrichLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {enrichData ? "Re-Enrich" : "AI Enrich"}
                </>
              )}
            </Button>

            <Popover open={listsOpen} onOpenChange={setListsOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-center bg-background border-border text-foreground hover:bg-secondary"
                >
                  Add to List
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80">
                <div className="space-y-3">
                  <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Existing lists</div>
                  <div className="space-y-1 max-h-44 overflow-auto pr-1">
                    {listNames.length === 0 ? (
                      <div className="text-sm text-muted-foreground">No lists yet. Create one below.</div>
                    ) : (
                      listNames.map((name) => (
                        <button
                          key={name}
                          onClick={() => addCompanyToList(name)}
                          className="w-full flex items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-secondary transition-colors"
                        >
                          <span className="truncate">{name}</span>
                          {listsForCompany.has(name) ? (
                            <span className="text-[10px] font-mono text-primary border border-primary/30 bg-primary/10 px-2 py-0.5 rounded">
                              Added
                            </span>
                          ) : null}
                        </button>
                      ))
                    )}
                  </div>

                  <div className="h-px bg-border" />

                  <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">Create new list</div>
                  <div className="flex items-center gap-2">
                    <Input
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      placeholder="e.g. Q1 outreach"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") createListAndAdd();
                      }}
                      className="bg-secondary border-border"
                    />
                    <Button onClick={createListAndAdd} size="sm" className="shrink-0">
                      Add
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </CardContent>
        </Card>
      </div>

      {/* Enrichment panel */}
      {(enrichLoading || enrichData || enrichError) && (
        <div className="mb-6">
          <div
            className="rounded-xl border"
            style={{
              backgroundColor: "#0a0f1c",
              borderColor: "#1e2d4a",
              padding: "20px 24px",
            }}
          >
            {enrichLoading && (
              <div className="flex flex-col items-center justify-center gap-3 py-4">
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Analyzing public data…</p>
              </div>
            )}

            {!enrichLoading && enrichError && (
              <div className="space-y-3">
                <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2">
                  <p className="text-sm text-destructive-foreground">{enrichError}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={handleEnrich}
                >
                  Retry
                </Button>
              </div>
            )}

            {!enrichLoading && enrichData && (
              <div className="space-y-5">
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-violet-600/20 text-violet-300">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-violet-300">AI Enrichment</h2>
                      <p className="text-xs text-muted-foreground">
                        Model-generated — verify before using in decisions.
                      </p>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-muted-foreground text-right">
                    Fetched at{" "}
                    {new Date(enrichData.fetched_at ?? new Date().toISOString()).toLocaleString()}
                  </div>
                </div>

                {/* Summary */}
                <div className="space-y-1">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                    Summary
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{enrichData.summary}</p>
                </div>

                {/* Two-column: What they do / AI Signals */}
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                      What They Do
                    </div>
                    <ul className="space-y-2">
                      {enrichData.what_they_do?.map((item) => (
                        <li key={item} className="flex items-start gap-3">
                          <span className="mt-1 w-2 h-2 rounded-full bg-violet-400 shrink-0" />
                          <span className="text-sm text-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                      AI Signals
                    </div>
                    <div className="space-y-3">
                      {enrichData.signals?.map((sig, idx) => {
                        const colorClass =
                          sig.type === "positive"
                            ? "bg-success"
                            : sig.type === "negative"
                              ? "bg-destructive"
                              : "bg-warning";
                        return (
                          <div key={`${sig.label}-${idx}`} className="flex gap-3">
                            <span className={`mt-1 w-2 h-2 rounded-full ${colorClass} shrink-0`} />
                            <div>
                              <div className="text-sm font-semibold text-foreground">{sig.label}</div>
                              <div className="text-xs text-muted-foreground mt-0.5">{sig.detail}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Keywords */}
                {enrichData.keywords?.length ? (
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                      Keywords
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {enrichData.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="px-2.5 py-1 rounded-full border border-violet-500/70 text-xs text-violet-200 bg-violet-500/10"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}

                {/* Thesis fit */}
                <div className="space-y-2">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                    Thesis Fit
                  </div>
                  <div className="rounded-lg border border-success/30 bg-success/10 px-3 py-2">
                    <p className="text-sm text-foreground">{enrichData.thesis_fit}</p>
                  </div>
                </div>

                {/* Sources */}
                {enrichData.sources?.length ? (
                  <div className="space-y-2">
                    <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                      Sources
                    </div>
                    <ul className="space-y-1 text-xs font-mono text-muted-foreground break-all">
                      {enrichData.sources.map((src) => (
                        <li key={src}>
                          <a
                            href={src}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-primary"
                          >
                            {src}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Notes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-mono uppercase tracking-widest text-muted-foreground">Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Textarea
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Add a note about this company…"
              className="min-h-[96px] bg-secondary border-border"
            />
            <div className="flex justify-end">
              <Button onClick={addNote} disabled={!noteDraft.trim()}>
                Add
              </Button>
            </div>
          </div>

          <div className="grid gap-3">
            {notes.length === 0 ? (
              <div className="text-sm text-muted-foreground">No notes yet.</div>
            ) : (
              notes.map((n) => (
                <div key={n.id} className="rounded-lg border border-border bg-card p-4">
                  <div className="text-xs font-mono text-muted-foreground mb-2">
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                  <div className="text-sm text-foreground whitespace-pre-wrap">{n.text}</div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompanyDetail;
