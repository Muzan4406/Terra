import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { DEFAULT_BUSINESS_SETTINGS } from "@shared/schema";
import { ArrowRight, CircleDollarSign, Copy, Link2, UsersRound } from "lucide-react";
import { Link } from "wouter";
import "./beko-pages.css";

interface TeamStats {
  level1Count: number;
  level2Count: number;
  level3Count: number;
  level1Investors: number;
  level2Investors: number;
  level3Investors: number;
  level1Investment: number;
  level2Investment: number;
  level3Investment: number;
  level1Commissions: number;
  level2Commissions: number;
  level3Commissions: number;
  totalCommissions: number;
}

interface ReferralSettings {
  referralLevel1Percentage: number;
  referralLevel2Percentage: number;
  referralLevel3Percentage: number;
}

const formatMoney = (amount: number) =>
  Number(amount || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 });

export default function TeamPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: stats, isLoading, isError, refetch } = useQuery<TeamStats>({
    queryKey: ["/api/team/stats"],
    enabled: Boolean(user),
  });
  const { data: settings } = useQuery<ReferralSettings>({
    queryKey: ["/api/settings/public"],
    enabled: Boolean(user),
  });
  const referralLink = user?.referralCode
    ? `${window.location.origin}/register?reg=${encodeURIComponent(user.referralCode)}`
    : "";

  const referralLevels = [
    {
      level: 1,
      count: stats?.level1Count ?? 0,
      investors: stats?.level1Investors ?? 0,
      investment: stats?.level1Investment ?? 0,
      commission: stats?.level1Commissions ?? 0,
      rate: settings?.referralLevel1Percentage ?? DEFAULT_BUSINESS_SETTINGS.referralLevel1Percentage,
    },
    {
      level: 2,
      count: stats?.level2Count ?? 0,
      investors: stats?.level2Investors ?? 0,
      investment: stats?.level2Investment ?? 0,
      commission: stats?.level2Commissions ?? 0,
      rate: settings?.referralLevel2Percentage ?? DEFAULT_BUSINESS_SETTINGS.referralLevel2Percentage,
    },
    {
      level: 3,
      count: stats?.level3Count ?? 0,
      investors: stats?.level3Investors ?? 0,
      investment: stats?.level3Investment ?? 0,
      commission: stats?.level3Commissions ?? 0,
      rate: settings?.referralLevel3Percentage ?? DEFAULT_BUSINESS_SETTINGS.referralLevel3Percentage,
    },
  ];
  const totalMembers = referralLevels.reduce((sum, item) => sum + item.count, 0);

  const copyReferralLink = async () => {
    if (!referralLink) return;
    try {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(referralLink);
          toast({ title: "Lien copié", description: "Partagez-le pour inviter un nouveau membre." });
          return;
        }
      } catch {
        // Fall back to the selection-based copy for browsers that deny Clipboard API access.
      }

      const textArea = document.createElement("textarea");
      textArea.value = referralLink;
      textArea.setAttribute("readonly", "");
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      let copied = false;
      try {
        textArea.focus();
        textArea.select();
        copied = document.execCommand("copy");
      } finally {
        textArea.remove();
      }
      if (!copied) throw new Error("Clipboard copy failed");
      toast({ title: "Lien copié", description: "Partagez-le pour inviter un nouveau membre." });
    } catch {
      toast({
        title: "Copie impossible",
        description: "Impossible de copier le lien. Sélectionnez-le puis copiez-le manuellement.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="nbc-team-page">
      <main className="nbc-team-layout">
        <section className="nbc-team-hero">
          <div className="nbc-team-hero-copy">
            <p className="nbc-team-eyebrow">NBC <span>•</span> VOTRE RÉSEAU</p>
            <h1>Votre équipe.<br />Votre progression.</h1>
            <p>Invitez des membres et suivez les résultats de votre réseau, niveau par niveau.</p>
          </div>
          <div className="nbc-team-hero-mark" aria-hidden="true">
            <UsersRound />
            <span>3</span>
          </div>
        </section>

        <section className="nbc-team-overview" aria-label="Résumé de l’équipe">
          <article className="nbc-team-metric nbc-team-metric--members">
            <span className="nbc-team-metric-icon"><UsersRound size={18} /></span>
            <span className="nbc-team-metric-label">Membres dans votre réseau</span>
            <strong>{isLoading ? "…" : totalMembers}</strong>
            <small>sur les trois niveaux</small>
          </article>
          <article className="nbc-team-metric nbc-team-metric--commission">
            <span className="nbc-team-metric-icon"><CircleDollarSign size={18} /></span>
            <span className="nbc-team-metric-label">Commissions reçues</span>
            <strong>{isLoading ? "…" : `${formatMoney(stats?.totalCommissions ?? 0)} F`}</strong>
            <small>cumul du réseau</small>
          </article>
        </section>

        <section className="nbc-team-invite" aria-labelledby="team-invite-title">
          <div className="nbc-team-invite-heading">
            <span className="nbc-team-invite-icon"><Link2 size={19} /></span>
            <div>
              <p>INVITATION PERSONNELLE</p>
              <h2 id="team-invite-title">Partagez votre lien</h2>
            </div>
          </div>
          <div className="nbc-team-link-row">
            <a
              href={referralLink || undefined}
              target="_blank"
              rel="noopener noreferrer"
              title={referralLink}
              data-testid="link-referral"
            >
              {referralLink || "Lien indisponible"}
            </a>
            <button
              type="button"
              onClick={() => void copyReferralLink()}
              disabled={!referralLink}
              aria-label="Copier le lien de parrainage"
              data-testid="button-copy-referral-link"
            >
              <Copy size={16} /> Copier
            </button>
          </div>
          <p className="nbc-team-invitation-code">Code d’invitation <strong>{user?.referralCode || "—"}</strong></p>
        </section>

        <section className="nbc-team-levels" aria-label="Niveaux de parrainage">
          <div className="nbc-team-section-heading">
            <div>
              <p>VUE D’ENSEMBLE</p>
              <h2>Résultats par niveau</h2>
            </div>
            <span>{isLoading ? "…" : `${totalMembers} membre${totalMembers === 1 ? "" : "s"}`}</span>
          </div>
          {isLoading ? (
            <div className="nbc-team-loading" role="status" aria-label="Chargement des statistiques">
              <span className="nbc-team-skeleton" />
              <span className="nbc-team-skeleton" />
              <span className="nbc-team-skeleton" />
            </div>
          ) : isError ? (
            <div className="nbc-team-error" role="alert">
              <strong>Équipe indisponible</strong>
              <span>Impossible de charger les statistiques de votre équipe.</span>
              <button type="button" onClick={() => void refetch()}>Réessayer</button>
            </div>
          ) : (
            <div className="nbc-team-level-list">
              {referralLevels.map((item) => (
                <Link
                  key={item.level}
                  href={`/team/level/${item.level}`}
                  className="nbc-team-level-card"
                  data-level={item.level}
                >
                  <div className="nbc-team-level-main">
                    <span className="nbc-team-level-number">0{item.level}</span>
                    <span className="nbc-team-level-title">
                      <strong>Niveau {item.level}</strong>
                      <small>{item.count} membre{item.count === 1 ? "" : "s"} · {item.investors} investisseur{item.investors === 1 ? "" : "s"}</small>
                    </span>
                    <span className="nbc-team-level-rate"><strong>{item.rate}%</strong><small>commission</small></span>
                    <ArrowRight size={19} aria-hidden="true" />
                  </div>
                  <dl className="nbc-team-level-stats">
                    <div><dt>Investissements</dt><dd>{formatMoney(item.investment)} FCFA</dd></div>
                    <div><dt>Commissions</dt><dd>{formatMoney(item.commission)} FCFA</dd></div>
                    <div><dt>Membres actifs</dt><dd>{item.investors}</dd></div>
                  </dl>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}