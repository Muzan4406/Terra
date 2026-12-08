import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertCircle, Clock, Wallet, Users, ShoppingBag, Shield, Gift } from "lucide-react";
import { DEFAULT_BUSINESS_SETTINGS } from "@shared/schema";

interface PublicBusinessSettings {
  signupBonus: number;
  depositMinimum: number;
  withdrawalMinimum: number;
  withdrawalFeePercentage: number;
  withdrawalStartHourGmt: number;
  withdrawalEndHourGmt: number;
  referralLevel1Percentage: number;
  referralLevel2Percentage: number;
  referralLevel3Percentage: number;
}

export default function RulesPage() {
  const [, navigate] = useLocation();
  const { data: businessSettings } = useQuery<PublicBusinessSettings>({
    queryKey: ["/api/settings/public"],
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });
  const signupBonus =
    businessSettings?.signupBonus ?? DEFAULT_BUSINESS_SETTINGS.signupBonus;
  const withdrawalMinimum =
    businessSettings?.withdrawalMinimum ?? DEFAULT_BUSINESS_SETTINGS.withdrawalMinimum;
  const depositMinimum =
    businessSettings?.depositMinimum ?? DEFAULT_BUSINESS_SETTINGS.depositMinimum;
  const withdrawalFeePercentage =
    businessSettings?.withdrawalFeePercentage ??
    DEFAULT_BUSINESS_SETTINGS.withdrawalFeePercentage;
  const withdrawalStartHourGmt =
    businessSettings?.withdrawalStartHourGmt ??
    DEFAULT_BUSINESS_SETTINGS.withdrawalStartHourGmt;
  const withdrawalEndHourGmt =
    businessSettings?.withdrawalEndHourGmt ??
    DEFAULT_BUSINESS_SETTINGS.withdrawalEndHourGmt;
  const referralRates = [
    businessSettings?.referralLevel1Percentage ??
      DEFAULT_BUSINESS_SETTINGS.referralLevel1Percentage,
    businessSettings?.referralLevel2Percentage ??
      DEFAULT_BUSINESS_SETTINGS.referralLevel2Percentage,
    businessSettings?.referralLevel3Percentage ??
      DEFAULT_BUSINESS_SETTINGS.referralLevel3Percentage,
  ];

  const rules = [
    {
      icon: Gift,
      title: "Inscription",
      items: [`Bonus d'inscription: ${signupBonus.toLocaleString("fr-FR")} FCFA`],
    },
    {
      icon: Wallet,
      title: "Dépôts",
      items: [
        `Dépôt minimum: ${depositMinimum.toLocaleString("fr-FR")} FCFA`,
        "Les dépôts sont traités dans les 24h",
        "Utilisez les moyens de paiement disponibles dans votre pays",
      ],
    },
    {
      icon: ShoppingBag,
      title: "Investissements",
      items: [
        "6 niveaux VIP disponibles (VIP1 à VIP6)",
        "Durée fixe: 100 jours par produit",
        "Gains quotidiens automatiques crédités chaque 24h",
        "Les gains sont crédités à la même heure d'achat du produit",
      ],
    },
    {
      icon: Clock,
      title: "Retraits",
      items: [
        `Retrait minimum: ${withdrawalMinimum.toLocaleString("fr-FR")} FCFA`,
        `Frais de retrait: ${withdrawalFeePercentage}%`,
        "Maximum 3 retraits par jour",
        `Heures GMT: ${withdrawalStartHourGmt}h-${withdrawalEndHourGmt}h`,
        "Produit VIP requis pour débloquer les retraits",
      ],
    },
    {
      icon: Users,
      title: "Parrainage",
      items: [
        "Le parrainage est organisé sur trois niveaux.",
        `Commissions actuelles: ${referralRates[0]}% / ${referralRates[1]}% / ${referralRates[2]}% (niveaux 1 / 2 / 3).`,
        "Les commissions sont calculées sur les achats de produits VIP.",
        "Consultez les montants applicables dans votre espace avant toute décision.",
      ],
    },
    {
      icon: Shield,
      title: "Sécurité",
      items: [
        "Ne partagez jamais votre mot de passe",
        "Utilisez un mot de passe fort",
        "Vérifiez toujours les informations avant un dépôt",
        "Contactez le service client en cas de problème",
      ],
    },
  ];

  return (
    <div className="nbc-route-page nbc-route-page--rules min-h-screen bg-background">
      <div className="max-w-md mx-auto">
        <header className="nbc-route-heading flex items-center gap-4 p-4 bg-card border-b border-card-border">
          <Button variant="ghost" size="icon" onClick={() => navigate("/account")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Règles de la plateforme</h1>
        </header>

        <div className="nbc-route-content p-4 space-y-4">
          <Card className="border-amber-500/30 bg-amber-500/10">
            <CardContent className="p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm">
                Veuillez lire attentivement les règles ci-dessous avant d'utiliser la plateforme. 
                Le non-respect de ces règles peut entraîner la suspension de votre compte.
              </p>
            </CardContent>
          </Card>

          {rules.map((section) => (
            <Card key={section.title}>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <section.icon className="h-5 w-5 text-primary" />
                  {section.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2">
                  {section.items.map((item, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
