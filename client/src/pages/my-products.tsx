import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  ArrowDownToLine,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CircleDollarSign,
  Loader2,
  Package,
  TrendingUp,
} from "lucide-react";
import { Link } from "wouter";
import { getProductMaturityInfo } from "@shared/product-maturity";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import "./beko-pages.css";

interface UserProduct {
  id: string;
  productId: string;
  purchasedAt: string;
  nextPayoutAt: string;
  pendingReturns: number;
  creditedReturns: number;
  cyclesCompleted: number;
  collectablePayoutAmount: number;
  isActive: boolean;
  assignedByAdmin: boolean;
  product: {
    id: string;
    name: string;
    level: number;
    price: number;
    dailyReturn: number;
    totalReturn: number;
    duration: number;
  };
}

const formatMoney = (amount: number) =>
  Number(amount || 0).toLocaleString("fr-FR", { maximumFractionDigits: 2 });

function formatDate(value: string | Date) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date indisponible"
    : date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
}

function formatDateTime(value: string | Date) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date indisponible"
    : new Intl.DateTimeFormat("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(date);
}

function getCycleEndDate(purchasedAt: string, durationDays: number) {
  const purchaseDate = new Date(purchasedAt);
  if (Number.isNaN(purchaseDate.getTime())) return "Date indisponible";
  const cycleEnd = new Date(purchaseDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
  return formatDate(cycleEnd);
}

export default function MyProductsPage() {
  const { user, refetchUser } = useAuth();
  const { toast } = useToast();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const {
    data: products,
    isLoading,
    isError,
    refetch,
  } = useQuery<UserProduct[]>({
    queryKey: ["/api/user/products"],
    enabled: Boolean(user),
    refetchInterval: 60_000,
  });

  const collectMutation = useMutation<
    { amount: number },
    Error,
    string
  >({
    mutationFn: async (userProductId) => {
      const response = await apiRequest(
        "POST",
        `/api/user/products/${encodeURIComponent(userProductId)}/collect`,
      );
      return response.json();
    },
    onSuccess: async ({ amount }) => {
      await Promise.all([
        refetch(),
        refetchUser(),
        queryClient.invalidateQueries({ queryKey: ["/api/user/products"] }),
      ]);
      toast({
        title: amount > 0 ? "Gain crédité" : "Gain déjà actualisé",
        description: amount > 0
          ? `${formatMoney(amount)} FCFA ont été ajoutés à votre solde disponible.`
          : "Le versement avait déjà été pris en compte.",
      });
    },
    onError: async (error) => {
      await Promise.all([refetch(), refetchUser()]);
      toast({
        title: "Collecte indisponible",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const activeProducts = products?.filter((product) => product.isActive) ?? [];
  const completedProducts = products?.filter((product) => !product.isActive) ?? [];

  if (!user) return null;

  return (
    <div className="beko-page beko-page--my-products">
      <div className="beko-shell">
        <header className="beko-topbar">
          <Link href="/account" className="beko-back" aria-label="Retour au compte" data-testid="button-back">
            <ArrowLeft size={19} />
          </Link>
          <h1>Mes investissements</h1>
          <span className="beko-brand">NBC</span>
        </header>

        <main>
          <div className="beko-content">
            {isLoading ? (
              <div className="grid gap-3" role="status" aria-label="Chargement des investissements">
                <Skeleton className="h-12 w-full rounded-2xl bg-emerald-100" />
                <Skeleton className="h-64 w-full rounded-3xl bg-emerald-100" />
                <Skeleton className="h-64 w-full rounded-3xl bg-emerald-100" />
              </div>
            ) : isError ? (
              <div className="beko-alert is-danger" role="alert">
                <strong>Investissements indisponibles</strong>
                Impossible de charger vos produits pour le moment.
                <button type="button" className="beko-inline-link mt-2 block" onClick={() => void refetch()}>
                  Réessayer
                </button>
              </div>
            ) : products?.length ? (
              <>
                {activeProducts.length > 0 && (
                  <section className="grid gap-3" aria-label="Produits actifs">
                    <div className="beko-section-heading">
                      <h2>En cours</h2>
                      <span>{activeProducts.length} produit{activeProducts.length === 1 ? "" : "s"}</span>
                    </div>
                    {activeProducts.map((investment) => {
                      const duration = Math.max(1, Number(investment.product.duration) || 1);
                      const maturity = getProductMaturityInfo(
                        investment.purchasedAt,
                        duration,
                        new Date(nowMs),
                      );
                      const payoutIsDue =
                        new Date(investment.nextPayoutAt).getTime() <= nowMs;
                      const creditedReturns = Number(investment.creditedReturns) || 0;
                      const collectableAmount =
                        Number(investment.collectablePayoutAmount) || 0;
                      const isCollecting =
                        collectMutation.isPending &&
                        collectMutation.variables === investment.id;

                      return (
                        <article
                          key={investment.id}
                          className="nbc-investment-card"
                          data-testid={`card-product-${investment.id}`}
                        >
                          <div className="nbc-investment-head">
                            <div className="nbc-investment-brand">
                              <BrandLogo className="h-10 w-10 object-contain" alt="NBC" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="m-0 truncate text-base font-extrabold">{investment.product.name}</h3>
                                <span className="nbc-investment-status">
                                  <TrendingUp size={12} aria-hidden="true" />
                                  Actif
                                </span>
                              </div>
                              <p className="nbc-investment-level">Niveau {investment.product.level}{investment.assignedByAdmin ? " · Attribué par NBC" : ""}</p>
                            </div>
                          </div>

                          <div className="nbc-investment-progress">
                            <div>
                              <span>Durée restante</span>
                              <strong data-testid="text-days-remaining">{maturity.daysRemaining} <small>jours</small></strong>
                            </div>
                            <span className="nbc-investment-progress-icon"><Clock3 size={19} /></span>
                          </div>

                          <div className="nbc-investment-stats">
                            <div className="nbc-investment-stat">
                              <span>Achat</span>
                              <strong>{formatMoney(investment.product.price)} FCFA</strong>
                            </div>
                            <div className="nbc-investment-stat nbc-investment-stat--gain">
                              <span>Gain quotidien</span>
                              <strong>+{formatMoney(investment.product.dailyReturn)} FCFA</strong>
                            </div>
                            <div className="nbc-investment-stat">
                              <span>Total crédité</span>
                              <strong data-testid="text-cumulative-revenue">{formatMoney(creditedReturns)} FCFA</strong>
                            </div>
                            <div className="nbc-investment-stat">
                              <span>Total prévu</span>
                              <strong>{formatMoney(investment.product.totalReturn)} FCFA</strong>
                            </div>
                          </div>

                          <div className="nbc-investment-foot">
                            <div className="nbc-investment-date">
                              <CalendarDays size={15} aria-hidden="true" />
                              <span>Acheté le <strong>{formatDate(investment.purchasedAt)}</strong></span>
                            </div>
                            <div className={`nbc-next-payout ${collectableAmount > 0 ? "is-due" : ""}`}>
                              <span className="nbc-payout-dot" />
                              <span>
                                {collectableAmount > 0
                                  ? payoutIsDue ? "Gain quotidien à collecter" : "Reliquat à collecter"
                                  : payoutIsDue
                                    ? "Gain dû, actualisation nécessaire"
                                    : "Prochain versement"}
                              </span>
                              <strong>
                                {collectableAmount > 0
                                  ? `${formatMoney(collectableAmount)} FCFA`
                                  : payoutIsDue
                                    ? "Réessayez dans un instant"
                                    : formatDateTime(investment.nextPayoutAt)}
                              </strong>
                              {collectableAmount > 0 && (
                                <Button
                                  type="button"
                                  className="nbc-payout-collect"
                                  disabled={collectMutation.isPending}
                                  onClick={() => collectMutation.mutate(investment.id)}
                                  data-testid={`button-collect-payout-${investment.id}`}
                                >
                                  {isCollecting
                                    ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                    : <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />}
                                  {isCollecting
                                    ? "Crédit en cours…"
                                    : payoutIsDue
                                      ? "Collecter le gain quotidien"
                                      : "Collecter les gains en attente"}
                                </Button>
                              )}
                            </div>
                            <div className="nbc-investment-end">
                              <Clock3 size={14} aria-hidden="true" />
                              <span>Fin estimée : {getCycleEndDate(investment.purchasedAt, duration)}</span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </section>
                )}

                {completedProducts.length > 0 && (
                  <section className="grid gap-3" aria-label="Produits terminés">
                    <div className="beko-section-heading">
                      <h2>Terminés</h2>
                      <span>{completedProducts.length} produit{completedProducts.length === 1 ? "" : "s"}</span>
                    </div>
                    {completedProducts.map((investment) => {
                      const duration = Math.max(1, Number(investment.product.duration) || 1);
                      const creditedReturns = Number(investment.creditedReturns) || 0;
                      const pendingReturns = Number(investment.pendingReturns) || 0;
                      const collectableAmount =
                        Number(investment.collectablePayoutAmount) || 0;
                      const isCollecting =
                        collectMutation.isPending &&
                        collectMutation.variables === investment.id;

                      return (
                        <article
                          key={investment.id}
                          className="nbc-investment-card is-completed"
                          data-testid={`card-product-completed-${investment.id}`}
                        >
                          <div className="nbc-investment-head">
                            <div className="nbc-investment-brand">
                              <BrandLogo className="h-10 w-10 object-contain" alt="NBC" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="m-0 truncate text-base font-extrabold">{investment.product.name}</h3>
                                <span className="nbc-investment-status is-completed">
                                  <CheckCircle2 size={12} aria-hidden="true" />
                                  Terminé
                                </span>
                              </div>
                              <p className="nbc-investment-level">Niveau {investment.product.level}{investment.assignedByAdmin ? " · Attribué par NBC" : ""}</p>
                            </div>
                          </div>
                          <div className="nbc-investment-stats">
                            <div className="nbc-investment-stat">
                              <span>Achat</span>
                              <strong>{formatMoney(investment.product.price)} FCFA</strong>
                            </div>
                            <div className="nbc-investment-stat">
                              <span>Gain quotidien</span>
                              <strong>+{formatMoney(investment.product.dailyReturn)} FCFA</strong>
                            </div>
                            <div className="nbc-investment-stat">
                              <span>Total crédité</span>
                              <strong>{formatMoney(creditedReturns)} FCFA</strong>
                            </div>
                            <div className="nbc-investment-stat">
                              <span>Total prévu</span>
                              <strong>{formatMoney(investment.product.totalReturn)} FCFA</strong>
                            </div>
                          </div>
                          <div className="nbc-investment-foot">
                            <div className="nbc-investment-date">
                              <CalendarDays size={15} aria-hidden="true" />
                              <span>Acheté le <strong>{formatDate(investment.purchasedAt)}</strong></span>
                            </div>
                            <div className={`nbc-next-payout is-completed ${collectableAmount > 0 ? "is-due" : ""}`}>
                              {pendingReturns > 0 ? <CircleDollarSign size={15} aria-hidden="true" /> : <CheckCircle2 size={15} aria-hidden="true" />}
                              <span>{collectableAmount > 0 ? "Reliquat à collecter" : `Cycle de ${duration} jours terminé`}</span>
                              {collectableAmount > 0 && <strong>{formatMoney(collectableAmount)} FCFA</strong>}
                              {collectableAmount > 0 && (
                                <Button
                                  type="button"
                                  className="nbc-payout-collect"
                                  disabled={collectMutation.isPending}
                                  onClick={() => collectMutation.mutate(investment.id)}
                                  data-testid={`button-collect-payout-${investment.id}`}
                                >
                                  {isCollecting
                                    ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                    : <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />}
                                  {isCollecting ? "Crédit en cours…" : "Collecter les gains en attente"}
                                </Button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </section>
                )}
              </>
            ) : (
              <div className="beko-panel grid justify-items-center gap-3 px-6 py-9 text-center">
                <span className="beko-action-icon h-12 w-12"><Package size={22} /></span>
                <strong className="text-sm">Aucun investissement pour le moment</strong>
                <p className="m-0 text-xs text-[#668078]">Vos produits actifs et terminés apparaîtront dans cette liste.</p>
                <Link href="/invest" className="beko-primary-button mt-1 max-w-xs no-underline" data-testid="button-invest">
                  Découvrir les produits
                </Link>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}