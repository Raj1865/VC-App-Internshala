import { List, Plus, Star } from "lucide-react";

const lists = [
  { id: 1, name: "Top AI/ML Picks", count: 4, updated: "2 hours ago" },
  { id: 2, name: "Climate Tech Watch", count: 3, updated: "1 day ago" },
  { id: 3, name: "Series A Pipeline", count: 5, updated: "3 days ago" },
  { id: 4, name: "Q1 2026 Outreach", count: 8, updated: "1 week ago" },
];

const Lists = () => {
  return (
    <div className="p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground mb-1">My Lists</h1>
          <p className="text-sm text-muted-foreground">Organize companies into curated lists</p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" />
          New List
        </button>
      </div>

      <div className="grid gap-3">
        {lists.map((list) => (
          <div
            key={list.id}
            className="flex items-center justify-between p-4 bg-card border border-border rounded-lg hover:border-primary/30 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                <List className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {list.name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {list.count} companies · Updated {list.updated}
                </p>
              </div>
            </div>
            <Star className="w-4 h-4 text-muted-foreground/40 hover:text-warning transition-colors" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Lists;
