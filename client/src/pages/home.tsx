import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { WhatsAppInvitePopup } from "@/components/whatsapp-invite-popup";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

interface PlatformSettings {
  customerService?: string | null;
  officialChannel?: string | null;
  discussionGroup?: string | null;
}

export default function HomePage() {
  const { user } = useAuth();
  const [showWhatsAppInvite, setShowWhatsAppInvite] = useState(false);

  const { data: settings } = useQuery<PlatformSettings>({
    queryKey: ["/api/settings/public"],
  });

  useEffect(() => {
    if (!user) return;
    try {
       setShowWhatsAppInvite(sessionStorage.getItem(`nbc:whatsapp-invite:${user.id}`) !== "dismissed");
    } catch {
      setShowWhatsAppInvite(true);
    }
  }, [user?.id]);

  const officialChannel = settings?.officialChannel?.trim() || "";
  const discussionGroup = settings?.discussionGroup?.trim() || "";

  const handleCloseWhatsAppInvite = () => {
    setShowWhatsAppInvite(false);
    if (!user) return;
    try {
     sessionStorage.setItem(`nbc:whatsapp-invite:${user.id}`, "dismissed");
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
            <p className="m-0 text-lg font-black tracking-[-.06em]">NBC</p>
          </div>
          <Link href="/account" className="dashboard-profile" aria-label="Ouvrir mon compte">{user.fullName.slice(0,1).toUpperCase()}</Link>
        </header>
        <section className="dashboard-welcome">
          <h1>Bonjour, {user.fullName.split(" ")[0]}.</h1>
        </section>
        <section className="dashboard-balance" aria-label="Résumé du compte">
          <div className="dashboard-balance-grid">
            <div className="dashboard-balance-amount"><span>Solde disponible</span><strong data-testid="text-account-balance"><span>{formatNumber(user.balance)}</span> <small>FCFA</small></strong></div>
          </div>
          <Link href="/account" className="dashboard-balance-link">Détails du compte <ArrowRight size={16}/></Link>
        </section>
        <section className="dashboard-quick-actions" aria-label="Actions principales">
          <Link href="/deposit" className="dashboard-quick-action">
            <img className="dashboard-quick-icon-image" src="/dashboard-deposit-icon.png" alt="" width="280" height="280" /><span>Dépôt</span><ArrowRight className="dashboard-quick-arrow" size={16} />
          </Link>
          <Link href="/withdraw" className="dashboard-quick-action">
            <img className="dashboard-quick-icon-image" src="/dashboard-withdraw-icon.png" alt="" width="280" height="280" /><span>Retrait</span><ArrowRight className="dashboard-quick-arrow" size={16} />
          </Link>
          <Link href="/invest" className="dashboard-quick-action">
            <img className="dashboard-quick-icon-image" src="/dashboard-invest-icon.png" alt="" width="280" height="280" /><span>Investir</span><ArrowRight className="dashboard-quick-arrow" size={16} />
          </Link>
          <Link href="/about" className="dashboard-quick-action">
            <img className="dashboard-quick-icon-image" src="/dashboard-about-icon.png" alt="" width="280" height="280" /><span>À propos</span><ArrowRight className="dashboard-quick-arrow" size={16} />
          </Link>
        </section>
        <section className="dashboard-showcase" aria-label="Images NBC">
          <img
            src="/dashboard-nbc-showcase.webp"
            alt="Régie NBC avec des écrans de diffusion et le logo NBC"
            loading="lazy"
            decoding="async"
          />
        </section>
      </main>

      <WhatsAppInvitePopup
        isOpen={showWhatsAppInvite && Boolean(officialChannel || discussionGroup)}
        onClose={handleCloseWhatsAppInvite}
        officialChannel={officialChannel}
        discussionGroup={discussionGroup}
      />
    </div>
  );
}