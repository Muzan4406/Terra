import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { TelegramChannelPopup } from "@/components/telegram-channel-popup";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { getTelegramUrl } from "@/lib/telegram-url";
import { Link } from "wouter";
import { ArrowDownToLine, ArrowUpFromLine, ArrowRight, CircleHelp, Clock3, Gift, TrendingUp, UsersRound, WalletCards } from "lucide-react";

interface PlatformSettings {
  telegramGroup?: string | null;
}

export default function HomePage() {
  const { user } = useAuth();
  const [showTelegramInvite, setShowTelegramInvite] = useState(false);

  const { data: settings } = useQuery<PlatformSettings>({
    queryKey: ["/api/settings/public"],
  });

  useEffect(() => {
    if (!user) return;
    try {
       setShowTelegramInvite(sessionStorage.getItem(`beko:telegram-invite:${user.id}`) !== "dismissed");
    } catch {
      setShowTelegramInvite(true);
    }
  }, [user?.id]);

  const telegramChannelUrl = getTelegramUrl(settings?.telegramGroup);

  const handleCloseTelegramInvite = () => {
    setShowTelegramInvite(false);
    if (!user) return;
    try {
     sessionStorage.setItem(`beko:telegram-invite:${user.id}`, "dismissed");
    } catch {
      // The invitation can still be dismissed for this page view.
    }
  };

  const formatNumber = (num: number) => num.toLocaleString("fr-FR");

  if (!user) {
    return (
      <div className="fixed inset-0 flex h-[100dvh] items-center justify-center overflow-hidden bg-background">
        <Skeleton className="h-screen w-full max-w-md" />
      </div>
    );
  }

  return (
    <div className="site-page dashboard-page min-h-[100dvh] w-full">
      <main className="dashboard-layout mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-7 lg:px-10">
        <header className="dashboard-header flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-11 w-11 rounded-xl object-contain" alt="" />
            <div><p className="m-0 text-lg font-black tracking-[-.06em]">NBC</p><p className="m-0 text-xs text-muted-foreground">Votre espace financier</p></div>
          </div>
          <Link href="/account" className="dashboard-profile" aria-label="Ouvrir mon compte">{user.fullName.slice(0,1).toUpperCase()}</Link>
        </header>
        <section className="dashboard-welcome">
          <div><p className="dashboard-kicker">ESPACE CLIENT · XOF</p><h1>Bonjour, {user.fullName.split(" ")[0]}.</h1><p>Vos opérations et vos placements, réunis au même endroit.</p></div>
          <div className="dashboard-mark" aria-hidden="true"><span>BF</span><span>TG</span><span>BJ</span><span>CI</span></div>
        </section>
        <section className="dashboard-balance" aria-label="Résumé du compte">
          <div className="flex items-start justify-between gap-3"><div><p className="dashboard-kicker">VOTRE SOLDE DISPONIBLE</p><h2>Un aperçu clair de vos fonds</h2></div><WalletCards className="h-7 w-7 opacity-70" /></div>
          <div className="dashboard-balance-grid">
            <div><span>Solde dépôt</span><strong data-testid="text-deposit-balance">{formatNumber(user.depositBalance)} <small>FCFA</small></strong></div>
            <div><span>Solde retrait</span><strong data-testid="text-withdrawal-balance">{formatNumber(user.withdrawalBalance)} <small>FCFA</small></strong></div>
          </div>
          <Link href="/account" className="dashboard-balance-link">Détails du compte <ArrowRight size={16}/></Link>
        </section>
        <section className="dashboard-section">
          <div className="dashboard-section-title"><div><p className="dashboard-kicker">GESTION QUOTIDIENNE</p><h2>Que souhaitez-vous faire ?</h2></div></div>
          <div className="dashboard-actions">
            <Link href="/deposit" className="dashboard-action"><span className="dashboard-action-icon"><ArrowDownToLine/></span><strong>Déposer</strong><small>Alimenter le compte</small></Link>
            <Link href="/withdraw" className="dashboard-action"><span className="dashboard-action-icon"><ArrowUpFromLine/></span><strong>Retirer</strong><small>Recevoir vos fonds</small></Link>
            <Link href="/invest" className="dashboard-action"><span className="dashboard-action-icon"><TrendingUp/></span><strong>Investir</strong><small>Voir les plans fixes</small></Link>
            <Link href="/tasks" className="dashboard-action"><span className="dashboard-action-icon"><Gift/></span><strong>Récompenses</strong><small>Suivre vos défis</small></Link>
          </div>
        </section>
        <section className="dashboard-lower">
          <Link href="/history" className="dashboard-feature-link"><span className="dashboard-feature-icon"><Clock3/></span><span><strong>Activité du compte</strong><small>Consulter les dépôts, retraits et revenus</small></span><ArrowRight className="ml-auto" size={17}/></Link>
          <Link href="/team" className="dashboard-feature-link"><span className="dashboard-feature-icon feature-cyan"><UsersRound/></span><span><strong>Votre équipe</strong><small>Parrainage et commissions par niveau</small></span><ArrowRight className="ml-auto" size={17}/></Link>
          <Link href="/about" className="dashboard-feature-link"><span className="dashboard-feature-icon feature-gold"><CircleHelp/></span><span><strong>À propos de NBC</strong><small>Services disponibles dans quatre pays</small></span><ArrowRight className="ml-auto" size={17}/></Link>
        </section>
      </main>

      <TelegramChannelPopup
        isOpen={showTelegramInvite && !!telegramChannelUrl}
        onClose={handleCloseTelegramInvite}
        telegramLink={telegramChannelUrl || ""}
      />
    </div>
  );
}