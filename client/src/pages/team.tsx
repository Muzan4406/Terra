import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { DEFAULT_BUSINESS_SETTINGS } from "@shared/schema";
import {
  ArrowRight,
  CircleDollarSign,
  Copy,
  Link2,
  ShoppingCart,
  UserRoundCheck,
  UsersRound,
  UserX,
} from "lucide-react";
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
  const activeMembers = referralLevels.reduce((sum, item) => sum + item.investors, 0);
  const teamInvestment = referralLevels.reduce((sum, item) => sum + item.investment, 0);
  const inactiveMembers = Math.max(0, totalMembers - activeMembers);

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
        // Fall back to selection-based copying when clipboard access is denied.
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
      <main className="nbc-team-shell">
        <header className="nbc-team-header">
          <span className="nbc-team-header-icon" aria-hidden="true"><UsersRound size={22} /></span>
          <h1>Équipe</h1>
        </header>

        <section className="nbc-team-invite" aria-labelledby="team-invite-title">
          <div className="nbc-team-invite-heading">
            <span className="nbc-team-invite-icon"><Link2 size={22} /></span>
            <div>
              <h2 id="team-invite-title">Mon lien d’invitation</h2>
              <p>Invitez vos amis et gagnez ensemble.</p>
            </div>
            <span className="nbc-team-invite-watermark" aria-hidden="true"><UsersRound size={62} /></span>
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
          <div className="nbc-team-invite-meta">
            <div className="nbc-team-code">
              <span>Mon code parrain</span>
              <strong>{user?.referralCode || "—"}</strong>
            </div>
            <div className="nbc-team-invite-count">
              <span>Membres directs</span>
              <strong>{isLoading ? "…" : referralLevels[0].count}</strong>
            </div>
            <div className="nbc-team-invite-count">
              <span>Membres totaux</span>
              <strong>{isLoading ? "…" : totalMembers}</strong>
            </div>
          </div>
        </section>

        {isError ? (
          <div className="nbc-team-error" role="alert">
            <div>
              <strong>Équipe indisponible</strong>
              <span>Impossible de charger les statistiques de votre équipe.</span>
            </div>
            <button type="button" onClick={() => void refetch()}>Réessayer</button>
          </div>
        ) : (
          <>
            <section className="nbc-team-summary" aria-label="Résumé de l’équipe">
              <article className="nbc-team-summary-card nbc-team-summary-card--blue">
                <span className="nbc-team-summary-icon"><ShoppingCart size={19} /></span>
                <span className="nbc-team-summary-label">Achats de l’équipe</span>
                <strong>{isLoading ? "…" : formatMoney(teamInvestment)}</strong>
                <small>FCFA</small>
              </article>
              <article className="nbc-team-summary-card nbc-team-summary-card--green">
                <span className="nbc-team-summary-icon"><CircleDollarSign size={19} /></span>
                <span className="nbc-team-summary-label">Revenu de l’équipe</span>
                <strong>{isLoading ? "…" : formatMoney(stats?.totalCommissions ?? 0)}</strong>
                <small>FCFA</small>
              </article>
              <article className="nbc-team-summary-card nbc-team-summary-card--violet">
                <span className="nbc-team-summary-icon"><UserRoundCheck size={19} /></span>
                <span className="nbc-team-summary-label">Membres actifs</span>
                <strong>{isLoading ? "…" : activeMembers}</strong>
              </article>
              <article className="nbc-team-summary-card nbc-team-summary-card--orange">
                <span className="nbc-team-summary-icon"><UserX size={19} /></span>
                <span className="nbc-team-summary-label">Membres sans investissement</span>
                <strong>{isLoading ? "…" : inactiveMembers}</strong>
              </article>
            </section>

            <section className="nbc-team-levels" aria-label="Niveaux de parrainage">
              <div className="nbc-team-level-tabs">
                {referralLevels.map((item) => (
                  <Link
                    key={item.level}
                    href={`/team/level/${item.level}`}
                    className="nbc-team-level-tab"
                    data-level={item.level}
                  >
                    <span>Équipe {item.level}</span>
                    <strong>{isLoading ? "…" : item.count}</strong>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                ))}
              </div>

              <div className="nbc-team-section-heading">
                <div>
                  <h2>Résultats par niveau</h2>
                  <p>Commissions et investissements de votre réseau.</p>
                </div>
                <span>{isLoading ? "…" : `${totalMembers} membre${totalMembers === 1 ? "" : "s"}`}</span>
              </div>

              {isLoading ? (
                <div className="nbc-team-loading" role="status" aria-label="Chargement des statistiques">
                  <span className="nbc-team-skeleton" />
                  <span className="nbc-team-skeleton" />
                  <span className="nbc-team-skeleton" />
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
                      <span className="nbc-team-level-number">0{item.level}</span>
                      <span className="nbc-team-level-title">
                        <strong>Niveau {item.level}</strong>
                        <small>{item.count} membre{item.count === 1 ? "" : "s"} · {item.investors} investisseur{item.investors === 1 ? "" : "s"}</small>
                      </span>
                      <span className="nbc-team-level-rate">
                        <strong>{item.rate}%</strong>
                        <small>commission</small>
                      </span>
                      <ArrowRight size={19} aria-hidden="true" />
                      <span className="nbc-team-level-detail">
                        <span>Investissements <strong>{formatMoney(item.investment)} FCFA</strong></span>
                        <span>Commissions <strong>{formatMoney(item.commission)} FCFA</strong></span>
                        <span>Investisseurs <strong>{item.investors}</strong></span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
