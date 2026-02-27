import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ArrowUpDown, TrendingUp, ChevronLeft, ChevronRight, BookmarkPlus, Check, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  companies,
  formatRaised,
  getScoreColor,
  getScoreBg,
  getStageBg,
  allCountries,
  allSectors,
  allStages,
} from "@/data/companies";
import type { Company } from "@/data/companies";

type SortKey = "name" | "score" | "raised" | "stage";
const ROWS_PER_PAGE = 8;

const Companies = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  // Save search state
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  const filtered = useMemo(() => {
    const result = companies.filter((c) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q));
      const matchSector = sectorFilter === "all" || c.sector === sectorFilter;
      const matchStage = stageFilter === "all" || c.stage === stageFilter;
      const matchCountry = countryFilter === "all" || c.country === countryFilter;
      return matchSearch && matchSector && matchStage && matchCountry;
    });

    result.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "score") cmp = a.score - b.score;
      else if (sortKey === "raised") cmp = a.raised - b.raised;
      else if (sortKey === "stage") cmp = a.stage.localeCompare(b.stage);
      return sortAsc ? cmp : -cmp;
    });

    return result;
  }, [search, sectorFilter, stageFilter, countryFilter, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE);

  // Reset page when filters change
  useEffect(() => setPage(1), [search, sectorFilter, stageFilter, countryFilter]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const handleSaveSearch = () => {
    if (!saveName.trim()) return;
    const existing = JSON.parse(localStorage.getItem("vc-saved-searches") || "[]");
    existing.push({
      id: Date.now(),
      name: saveName.trim(),
      query: search,
      sector: sectorFilter,
      stage: stageFilter,
      country: countryFilter,
      resultCount: filtered.length,
      savedAt: new Date().toISOString(),
    });
    localStorage.setItem("vc-saved-searches", JSON.stringify(existing));
    setSaveName("");
    setShowSaveInput(false);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const SortHeader = ({ label, k }: { label: string; k: SortKey }) => (
    <button
      onClick={() => toggleSort(k)}
      className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
    >
      {label}
      <ArrowUpDown className={`w-3 h-3 ${sortKey === k ? "text-primary" : ""}`} />
    </button>
  );

  const hasFilters = search || sectorFilter !== "all" || stageFilter !== "all" || countryFilter !== "all";

  return (
    <div className="p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground mb-1">Companies</h1>
          <p className="text-sm text-muted-foreground">
            {filtered.length} of {companies.length} companies
          </p>
        </div>
        {/* Save Search */}
        <div className="flex items-center gap-2">
          {justSaved && (
            <span className="text-xs text-success flex items-center gap-1 animate-fade-in">
              <Check className="w-3 h-3" /> Saved
            </span>
          )}
          {showSaveInput ? (
            <div className="flex items-center gap-2 animate-fade-in">
              <Input
                placeholder="Search name..."
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSaveSearch()}
                className="h-8 w-44 bg-secondary border-border text-sm"
                autoFocus
              />
              <button
                onClick={handleSaveSearch}
                className="p-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => { setShowSaveInput(false); setSaveName(""); }}
                className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowSaveInput(true)}
              disabled={!hasFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-secondary text-secondary-foreground hover:text-foreground border border-border hover:border-primary/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save Search
            </button>
          )}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col lg:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, description, or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Select value={sectorFilter} onValueChange={setSectorFilter}>
            <SelectTrigger className="w-[150px] bg-secondary border-border text-sm">
              <SelectValue placeholder="Sector" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sectors</SelectItem>
              {allSectors.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger className="w-[140px] bg-secondary border-border text-sm">
              <SelectValue placeholder="Stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              {allStages.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={countryFilter} onValueChange={setCountryFilter}>
            <SelectTrigger className="w-[130px] bg-secondary border-border text-sm">
              <SelectValue placeholder="Country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Countries</SelectItem>
              {allCountries.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left p-3"><SortHeader label="Company" k="name" /></th>
                <th className="text-left p-3"><SortHeader label="Stage" k="stage" /></th>
                <th className="text-left p-3 hidden md:table-cell">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Sector</span>
                </th>
                <th className="text-right p-3"><SortHeader label="Raised" k="raised" /></th>
                <th className="text-center p-3"><SortHeader label="Score" k="score" /></th>
                <th className="text-left p-3 hidden lg:table-cell">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Signal</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((company) => (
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
                    <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-md font-mono text-xs font-semibold border ${getScoreColor(company.score)} ${getScoreBg(company.score)}`}>
                      {company.score}
                    </span>
                  </td>
                  <td className="p-3 hidden lg:table-cell">
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className="w-3 h-3 text-muted-foreground shrink-0" />
                      <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                        {company.signals[0]}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center text-muted-foreground text-sm">
            No companies match your filters.
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-muted-foreground font-mono">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-8 h-8 rounded-md text-xs font-mono transition-colors ${
                  n === currentPage
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Companies;
