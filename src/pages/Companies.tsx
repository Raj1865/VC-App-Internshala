import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowUpDown, TrendingUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { companies, formatRaised, getScoreColor, getScoreBorderColor, getStageBg } from "@/data/companies";
import type { Company } from "@/data/companies";

type SortKey = "name" | "score" | "raised" | "stage";

const Companies = () => {
  const [search, setSearch] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("All");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortAsc, setSortAsc] = useState(false);

  const sectors = ["All", "AI/ML", "FinTech", "Climate Tech", "Developer Tools", "HealthTech"];

  const filtered = useMemo(() => {
    let result = companies.filter((c) => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());
      const matchSector = sectorFilter === "All" || c.sector === sectorFilter;
      return matchSearch && matchSector;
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
  }, [search, sectorFilter, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(false); }
  };

  const SortHeader = ({ label, sortKeyName }: { label: string; sortKeyName: SortKey }) => (
    <button
      onClick={() => toggleSort(sortKeyName)}
      className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
    >
      {label}
      <ArrowUpDown className="w-3 h-3" />
    </button>
  );

  return (
    <div className="p-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground mb-1">Companies</h1>
        <p className="text-sm text-muted-foreground">
          Tracking {companies.length} companies across {sectors.length - 1} sectors
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-secondary border-border text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {sectors.map((s) => (
            <button
              key={s}
              onClick={() => setSectorFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                sectorFilter === s
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "bg-secondary text-muted-foreground hover:text-foreground border border-transparent"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-secondary/50">
                <th className="text-left p-3"><SortHeader label="Company" sortKeyName="name" /></th>
                <th className="text-left p-3"><SortHeader label="Stage" sortKeyName="stage" /></th>
                <th className="text-left p-3 hidden md:table-cell">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Sector</span>
                </th>
                <th className="text-right p-3"><SortHeader label="Raised" sortKeyName="raised" /></th>
                <th className="text-center p-3"><SortHeader label="Score" sortKeyName="score" /></th>
                <th className="text-left p-3 hidden lg:table-cell">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Signals</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((company) => (
                <CompanyRow key={company.id} company={company} />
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
    </div>
  );
};

function CompanyRow({ company }: { company: Company }) {
  return (
    <tr className="border-b border-border hover:bg-secondary/30 transition-colors group">
      <td className="p-3">
        <Link to={`/companies/${company.id}`} className="block">
          <div className="font-medium text-foreground group-hover:text-primary transition-colors">
            {company.name}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">{company.hq}</div>
        </Link>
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
        <div className="flex justify-center">
          <span className={`score-ring ${getScoreColor(company.score)} ${getScoreBorderColor(company.score)}`}>
            {company.score}
          </span>
        </div>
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
  );
}

export default Companies;
