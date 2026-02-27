import { useEffect, useMemo, useState } from "react";
import { Download, List, Plus, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  companies,
  formatRaised,
  getScoreBg,
  getScoreColor,
  getStageBg,
} from "@/data/companies";

type CompanyLists = Record<string, string[]>;
const LISTS_KEY = "vc-company-lists";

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

const Lists = () => {
  const navigate = useNavigate();
  const [lists, setLists] = useState<CompanyLists>({});
  const [selectedList, setSelectedList] = useState<string | null>(null);
  const [newListName, setNewListName] = useState("");

  useEffect(() => {
    const initial = safeReadLists();
    setLists(initial);
    const names = Object.keys(initial).sort((a, b) => a.localeCompare(b));
    setSelectedList((prev) => prev ?? names[0] ?? null);
  }, []);

  const listNames = useMemo(
    () => Object.keys(lists).sort((a, b) => a.localeCompare(b)),
    [lists],
  );

  useEffect(() => {
    if (selectedList && listNames.includes(selectedList)) return;
    setSelectedList(listNames[0] ?? null);
  }, [listNames, selectedList]);

  const selected = useMemo(() => {
    const ids = selectedList ? lists[selectedList] ?? [] : [];
    const idSet = new Set(ids);
    const selectedCompanies = companies.filter((c) => idSet.has(c.id));
    return { ids, selectedCompanies };
  }, [lists, selectedList]);

  const createList = () => {
    const name = newListName.trim();
    if (!name) return;
    setLists((prev) => {
      if (prev[name]) return prev;
      const next = { ...prev, [name]: [] };
      safeWriteLists(next);
      return next;
    });
    setSelectedList(name);
    setNewListName("");
  };

  const removeCompanyFromList = (companyId: string) => {
    if (!selectedList) return;
    setLists((prev) => {
      const prevIds = prev[selectedList] ?? [];
      const nextIds = prevIds.filter((id) => id !== companyId);
      const next = { ...prev, [selectedList]: nextIds };
      safeWriteLists(next);
      return next;
    });
  };

  const exportJson = () => {
    if (!selectedList) return;
    const payload = {
      list: selectedList,
      exportedAt: new Date().toISOString(),
      companies: selected.selectedCompanies,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedList.replace(/[^a-z0-9-_]+/gi, "_")}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground mb-1">My Lists</h1>
          <p className="text-sm text-muted-foreground">Organize companies into curated lists</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        {/* Left sidebar */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="p-4 border-b border-border">
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-3">
              Lists
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="Create a new list…"
                className="bg-secondary border-border"
                onKeyDown={(e) => {
                  if (e.key === "Enter") createList();
                }}
              />
              <Button onClick={createList} size="icon" aria-label="Create list">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="p-2">
            {listNames.length === 0 ? (
              <div className="p-3 text-sm text-muted-foreground">No lists yet.</div>
            ) : (
              <div className="grid gap-1">
                {listNames.map((name) => {
                  const isActive = selectedList === name;
                  const count = (lists[name] ?? []).length;
                  return (
                    <button
                      key={name}
                      onClick={() => setSelectedList(name)}
                      className={`w-full flex items-center justify-between rounded-md px-3 py-2 transition-colors ${
                        isActive ? "bg-secondary text-foreground" : "hover:bg-secondary/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <List className={`w-4 h-4 shrink-0 ${isActive ? "text-primary" : ""}`} />
                        <span className="text-sm truncate">{name}</span>
                      </span>
                      <span className="text-xs font-mono tabular-nums text-muted-foreground">{count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right panel */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                Selected list
              </div>
              <div className="text-sm font-medium text-foreground truncate">
                {selectedList ?? "—"}
              </div>
            </div>
            <Button
              onClick={exportJson}
              disabled={!selectedList}
              variant="outline"
              className="bg-background border-border hover:bg-secondary"
            >
              <Download className="w-4 h-4" />
              Export JSON
            </Button>
          </div>

          {!selectedList ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              Create or select a list to view companies.
            </div>
          ) : selected.selectedCompanies.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              No companies in this list yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary/50">
                    <th className="text-left p-3">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Company
                      </span>
                    </th>
                    <th className="text-left p-3">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Stage
                      </span>
                    </th>
                    <th className="text-left p-3 hidden md:table-cell">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Sector
                      </span>
                    </th>
                    <th className="text-right p-3">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Raised
                      </span>
                    </th>
                    <th className="text-center p-3">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Score
                      </span>
                    </th>
                    <th className="text-left p-3 hidden lg:table-cell">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Signal
                      </span>
                    </th>
                    <th className="text-right p-3">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                        Remove
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {selected.selectedCompanies.map((company) => (
                    <tr
                      key={company.id}
                      onClick={() => navigate(`/companies/${company.id}`)}
                      className="border-b border-border hover:bg-secondary/30 transition-colors cursor-pointer group"
                    >
                      <td className="p-3">
                        <div className="font-medium text-foreground group-hover:text-primary transition-colors">
                          {company.name}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">{company.hq}</div>
                      </td>
                      <td className="p-3">
                        <span className={`stage-badge ${getStageBg(company.stage)}`}>
                          {company.stage}
                        </span>
                      </td>
                      <td className="p-3 hidden md:table-cell">
                        <span className="text-xs text-muted-foreground">{company.sector}</span>
                      </td>
                      <td className="p-3 text-right">
                        <span className="data-cell text-foreground">{formatRaised(company.raised)}</span>
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md font-mono text-xs font-semibold border ${getScoreColor(company.score)} ${getScoreBg(company.score)}`}
                        >
                          {company.score}
                        </span>
                      </td>
                      <td className="p-3 hidden lg:table-cell">
                        <span className="text-xs text-muted-foreground truncate max-w-[220px] inline-block">
                          {company.signals[0]}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-muted-foreground hover:text-destructive hover:bg-secondary"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeCompanyFromList(company.id);
                          }}
                          aria-label="Remove company from list"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Lists;
