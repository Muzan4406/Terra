import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { Skeleton } from "@/components/ui/skeleton";
import "./beko-pages.css";

interface PlatformSettings {
  customerService?: string | null;
  officialChannel?: string | null;
  discussionGroup?: string | null;
}

export default function CustomerServicePage() {
  const { data: settings, isLoading, isError, refetch } = useQuery<PlatformSettings>({
    queryKey: ["/api/settings/public"],
  });
  const contactLinks = [
    {
      title: "Canal WhatsApp officiel",
      description: "Recevez les annonces et informations officielles de NBC.",
      href: settings?.officialChannel?.trim(),
      testId: "link-beko-whatsapp-channel",
      Icon: SiWhatsapp,
    },
    {
      title: "Groupe de discussion WhatsApp",
      description: "Échangez avec la communauté NBC.",
      href: settings?.discussionGroup?.trim(),
      testId: "link-beko-whatsapp-group",
      Icon: SiWhatsapp,
    },
    {
      title: "Assistance WhatsApp",
      description: "Contactez directement notre équipe de support.",
      href: settings?.customerService?.trim(),
      testId: "link-beko-whatsapp-support",
      Icon: SiWhatsapp,
    },
  ];

  return (
    <div className="beko-page">
      <div className="beko-shell">
        <header className="beko-topbar"><h1>Service client</h1></header>
        <main className="beko-content">
          <section className="grid gap-3" aria-label="Liens WhatsApp">
            <div className="beko-section-heading">
              <h2>Nous contacter</h2>
              <span>WhatsApp</span>
            </div>
            {isLoading ? (
              <div className="grid gap-3" aria-label="Chargement des liens WhatsApp">
                {[1, 2, 3].map((item) => <Skeleton key={item} className="h-24 rounded-2xl" />)}
              </div>
            ) : isError ? (
              <div className="beko-alert is-danger" role="alert">
                Impossible de charger les liens de contact.
                <button type="button" className="beko-inline-link mt-2 block" onClick={() => void refetch()}>Réessayer</button>
              </div>
            ) : (
              contactLinks.map(({ title, description, href, testId, Icon }) => {
                const content = (
                  <>
                    <span className="beko-whatsapp-brand" aria-hidden="true"><Icon /></span>
                    <span className="beko-action-copy">
                      <strong>{title}</strong>
                      <small>{href ? description : "Lien WhatsApp non configuré pour le moment."}</small>
                    </span>
                    {href && <ArrowUpRight className="beko-arrow h-5 w-5" aria-hidden="true" />}
                  </>
                );
                return href ? (
                  <a key={title} href={href} target="_blank" rel="noopener noreferrer" className="beko-action beko-whatsapp-link rounded-2xl px-4 py-4" data-testid={testId}>
                    {content}
                  </a>
                ) : (
                  <div key={title} className="beko-action beko-whatsapp-link cursor-not-allowed rounded-2xl px-4 py-4 opacity-70" aria-disabled="true" data-testid={`${testId}-unavailable`}>
                    {content}
                  </div>
                );
              })
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
