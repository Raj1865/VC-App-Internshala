import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Globe, Calendar, Users, TrendingUp, Zap, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { companies, formatRaised, getScoreColor, getScoreBorderColor, getStageBg } from "@/data/companies";

const CompanyDetail = () => {
  const { id } = useParams();
  const company = companies.find((c) => c.id === id);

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

  return (
    <div className="p-6 animate-fade-in max-w-4xl">
      <Link to="/companies" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Companies
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-semibold text-foreground">{company.name}</h1>
            <span className={`stage-badge ${getStageBg(company.stage)}`}>{company.stage}</span>
          </div>
          <p className="text-muted-foreground">{company.description}</p>
        </div>
        <div className="flex flex-col items-center gap-1 shrink-0">
          <span className={`score-ring w-16 h-16 text-lg ${getScoreColor(company.score)} ${getScoreBorderColor(company.score)}`}>
            {company.score}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Thesis Match</span>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Globe, label: "HQ", value: company.hq },
          { icon: Calendar, label: "Founded", value: String(company.founded) },
          { icon: Users, label: "Employees", value: company.employees },
          { icon: TrendingUp, label: "Total Raised", value: formatRaised(company.raised) },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon className="w-4 h-4 text-muted-foreground" />
              <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{label}</span>
            </div>
            <p className="text-sm font-medium text-foreground font-mono">{value}</p>
          </div>
        ))}
      </div>

      {/* Sector & Tags */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Sector & Tags</h3>
          <Badge variant="secondary" className="mb-3 font-mono text-xs">{company.sector}</Badge>
          <div className="flex flex-wrap gap-2">
            {company.tags.map((tag) => (
              <span key={tag} className="px-2 py-1 bg-secondary rounded text-xs text-secondary-foreground">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-3">Signals</h3>
          <div className="space-y-2">
            {company.signals.map((signal) => (
              <div key={signal} className="flex items-center gap-2">
                <Zap className="w-3 h-3 text-primary shrink-0" />
                <span className="text-sm text-foreground">{signal}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Website */}
      <a
        href={company.website}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
      >
        <ExternalLink className="w-4 h-4" />
        {company.website}
      </a>
    </div>
  );
};

export default CompanyDetail;
