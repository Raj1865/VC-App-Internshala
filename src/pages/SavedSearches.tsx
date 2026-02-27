import { Bookmark, Search, Clock, Trash2 } from "lucide-react";

const savedSearches = [
  { id: 1, query: "AI/ML companies, Series A, score > 80", results: 3, lastRun: "10 min ago" },
  { id: 2, query: "Climate Tech, Europe, raised > $5M", results: 2, lastRun: "1 hour ago" },
  { id: 3, query: "FinTech, seed stage, US/UK", results: 2, lastRun: "3 hours ago" },
  { id: 4, query: "Developer Tools, pre-seed, score > 60", results: 2, lastRun: "1 day ago" },
  { id: 5, query: "HealthTech, raised > $10M", results: 2, lastRun: "2 days ago" },
];

const SavedSearches = () => {
  return (
    <div className="p-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground mb-1">Saved Searches</h1>
        <p className="text-sm text-muted-foreground">Your saved filters and search queries</p>
      </div>

      <div className="grid gap-3">
        {savedSearches.map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between p-4 bg-card border border-border rounded-lg hover:border-primary/30 transition-colors group"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                <Search className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{s.query}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                  <span className="font-mono">{s.results} results</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {s.lastRun}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 ml-3">
              <button className="p-2 rounded-md hover:bg-secondary text-muted-foreground hover:text-primary transition-colors">
                <Bookmark className="w-4 h-4" />
              </button>
              <button className="p-2 rounded-md hover:bg-secondary text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SavedSearches;
