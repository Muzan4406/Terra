import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  registerSchema,
  ELIGIBLE_COUNTRIES,
  DEFAULT_BUSINESS_SETTINGS,
} from "@shared/schema";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, LockKeyhole, Share2, UserRound } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { CountryFlagIcon } from "@/components/beko-icons";
import { AuthFieldIcon } from "@/components/auth-field-icon";
import type { z } from "zod";

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register } = useAuth();
  const { data: businessSettings } = useQuery<{ signupBonus: number }>({
    queryKey: ["/api/settings/public"],
  });
  const [, navigate] = useLocation();
  const search = useSearch();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const signupBonus =
    businessSettings?.signupBonus ?? DEFAULT_BUSINESS_SETTINGS.signupBonus;

  const params = new URLSearchParams(search);
  const inviteCode = params.get("reg") || "";

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      country: "CI",
      password: "",
      invitationCode: inviteCode,
    },
  });

  const selectedCountry = ELIGIBLE_COUNTRIES.find(c => c.code === form.watch("country"));

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      await register(data);
      toast({ 
        title: "Inscription réussie!", 
        description: `Bonus de ${signupBonus.toLocaleString("fr-FR")} FCFA crédité sur votre compte!`
      });
      navigate("/");
    } catch (error) {
      toast({
        title: "Erreur d'inscription",
        description: error instanceof Error ? error.message : "Une erreur est survenue",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="nbc-auth-page nbc-auth-page--register min-h-[100dvh]">
      <div className="nbc-auth-intro">
        <div className="nbc-auth-logo-frame isolate">
          <BrandLogo className="h-full w-full object-contain mix-blend-multiply" />
        </div>
        <p className="nbc-auth-kicker">NBC · communauté régionale</p>
        <h1>Faites grandir<br />vos ambitions.</h1>
        <p className="nbc-auth-lede">Ouvrez votre compte et commencez à piloter vos projets depuis un seul espace.</p>
        <div className="nbc-signup-offer">
          <span>BONUS DE BIENVENUE</span>
          <strong>{signupBonus.toLocaleString("fr-FR")} <small>FCFA</small></strong>
          <p>Crédité sur votre compte après inscription.</p>
        </div>
        <div className="nbc-auth-ornament" aria-hidden="true">
          <i /><i /><i /><i /><i /><i />
        </div>
      </div>

      <div className="nbc-auth-card auth-form-panel">
        <div className="nbc-auth-form-heading">
          <span>PREMIÈRE ÉTAPE</span>
          <h2>Créer un compte</h2>
          <p>Vos informations restent protégées.</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm text-gray-600 mb-2">Nom complet</p>
                  <FormControl>
                    <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-border bg-muted/70 p-1.5 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
                      <AuthFieldIcon icon={UserRound} />
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Votre nom complet"
                          autoComplete="name"
                          className="h-11 min-w-0 flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
                          data-testid="input-fullname"
                        />
                      </FormControl>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm text-gray-600 mb-2">Numéro de téléphone</p>
                  <FormControl>
                    <div className="flex min-w-0 items-center gap-1.5 rounded-2xl border border-border bg-muted/70 p-1.5 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
                      <AuthFieldIcon icon={UserRound} />
                      <FormField
                        control={form.control}
                        name="country"
                        render={({ field: countryField }) => (
                          <Select value={countryField.value} onValueChange={countryField.onChange}>
                            <SelectTrigger className="h-11 w-24 shrink-0 rounded-lg border-0 border-r border-border bg-transparent px-1.5 focus:ring-0">
                              <SelectValue>
                                {selectedCountry ? (
                                  <span className="flex items-center gap-1.5">
                                    <CountryFlagIcon code={selectedCountry.code} className="h-5 w-5" />
                                    <span>+{selectedCountry.dialCode}</span>
                                  </span>
                                ) : "+225"}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="country-select-content">
                              {ELIGIBLE_COUNTRIES.map((country) => (
                                <SelectItem key={country.code} value={country.code}>
                                  <span className="flex items-center gap-2">
                                    <CountryFlagIcon code={country.code} />
                                    <span>{country.name}</span>
                                    <span className="ml-auto text-muted-foreground">+{country.dialCode}</span>
                                  </span>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      <FormControl>
                        <Input
                          {...field}
                          type="tel"
                          autoComplete="tel"
                          placeholder="Votre numéro de téléphone"
                          className="h-11 min-w-0 flex-1 border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
                          data-testid="input-phone"
                        />
                      </FormControl>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm text-gray-600 mb-2">Choisissez un mot de passe</p>
                  <FormControl>
                    <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-border bg-muted/70 p-1.5 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          autoComplete="new-password"
                          placeholder="6 caractères minimum"
                          className="h-11 min-w-0 flex-1 border-0 bg-transparent px-2 shadow-none focus-visible:ring-0"
                          data-testid="input-password"
                        />
                      </FormControl>
                      <AuthFieldIcon icon={LockKeyhole} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="invitationCode"
              render={({ field }) => (
                <FormItem>
                  <p className="text-sm text-gray-600 mb-2">Code d'invitation (optionnel)</p>
                  <FormControl>
                    <div className="flex min-w-0 items-center gap-2 rounded-2xl border border-border bg-muted/70 p-1.5 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Code de parrainage"
                          className="h-11 min-w-0 flex-1 border-0 bg-transparent px-2 shadow-none focus-visible:ring-0"
                          data-testid="input-invitation"
                        />
                      </FormControl>
                      <AuthFieldIcon icon={Share2} />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base mt-2 shadow-md"
              disabled={isLoading}
              data-testid="button-register"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Inscription...
                </>
              ) : (
                "S'inscrire"
              )}
            </Button>
          </form>
        </Form>

        <div className="nbc-auth-switch">
          <span>Déjà membre ?</span>
          <Link href="/login">
            <span data-testid="link-login">
              Se connecter
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
