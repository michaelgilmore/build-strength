import { useCallback, useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { Dumbbell, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface OAuthDetails {
  client?: { name?: string; redirect_uri?: string; redirect_uris?: string[] };
  scope?: string;
  scopes?: string[];
  redirect_url?: string;
  redirect_to?: string;
}

const scopeLabels: Record<string, string> = {
  openid: "Confirm your identity",
  email: "Share your email address",
  profile: "Share your basic profile",
};

export default function OAuthConsent() {
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const { user, loading } = useAuth();
  const [details, setDetails] = useState<OAuthDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadDetails = useCallback(async () => {
    if (!authorizationId) {
      setError("This connection request is missing its authorization ID. Ask the AI chat to connect again.");
      return;
    }
    const { data, error: detailsError } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
    if (detailsError) {
      setError(detailsError.message);
      return;
    }
    const result = data as OAuthDetails | null;
    const immediate = result?.redirect_url ?? result?.redirect_to;
    if (immediate && !result?.client) {
      window.location.assign(immediate);
      return;
    }
    setDetails(result);
  }, [authorizationId]);

  useEffect(() => {
    if (!loading && user) void loadDetails();
  }, [loading, user, loadDetails]);

  async function decide(approve: boolean) {
    setBusy(true);
    setError(null);
    const { data, error: decisionError } = approve
      ? await supabase.auth.oauth.approveAuthorization(authorizationId)
      : await supabase.auth.oauth.denyAuthorization(authorizationId);
    if (decisionError) {
      setBusy(false);
      setError(decisionError.message);
      return;
    }
    const result = data as { redirect_url?: string; redirect_to?: string } | null;
    const target = result?.redirect_url ?? result?.redirect_to;
    if (!target) {
      setBusy(false);
      setError("No return address was provided. Ask the AI chat to connect again.");
      return;
    }
    window.location.assign(target);
  }

  if (!authorizationId) {
    return <main className="min-h-screen grid place-items-center px-4"><p role="alert" className="card-intense p-6 max-w-md">This connection request is missing its authorization ID. Ask the AI chat to connect again.</p></main>;
  }
  if (loading) {
    return <main className="min-h-screen grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-primary" aria-label="Loading account" /></main>;
  }
  if (!user) {
    const next = `/.lovable/oauth/consent?authorization_id=${encodeURIComponent(authorizationId)}`;
    return <Navigate to={`/auth?next=${encodeURIComponent(next)}`} replace />;
  }

  const clientName = details?.client?.name ?? "this AI chat";
  const redirectUri = details?.client?.redirect_uri ?? details?.client?.redirect_uris?.[0];
  const scopes = details?.scopes ?? details?.scope?.split(" ").filter(Boolean) ?? [];

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <section className="card-intense w-full max-w-md p-6 space-y-6" aria-busy={busy}>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-fire flex items-center justify-center">
            <Dumbbell className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Muscle Forge</p>
            <h1 className="text-2xl font-display">Connect {clientName}</h1>
          </div>
        </div>

        {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

        {!details && !error ? (
          <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary" aria-label="Loading connection request" /></div>
        ) : details ? (
          <>
            <div className="space-y-3 text-sm">
              <p><span className="font-medium">{clientName}</span> will be able to read your exercises, routines and completed workout sets, and record completed sets when you ask.</p>
              {redirectUri && <p className="text-muted-foreground break-all">Returns to: {redirectUri}</p>}
              <div className="rounded-lg bg-secondary/60 p-4 space-y-2">
                {scopes.length ? scopes.map((scope) => <p key={scope}>{scopeLabels[scope] ?? `Additional permission requested: ${scope}`}</p>) : <p>Access your Muscle Forge training data as you.</p>}
              </div>
              <p className="flex gap-2 text-muted-foreground"><ShieldCheck className="w-5 h-5 shrink-0 text-primary" />Access is limited to your account. These tools cannot edit or delete existing sets or change your exercise defaults.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" size="lg" disabled={busy} onClick={() => void decide(false)}>Cancel connection</Button>
              <Button variant="fire" size="lg" disabled={busy} onClick={() => void decide(true)}>{busy ? <Loader2 className="animate-spin" /> : "Approve"}</Button>
            </div>
          </>
        ) : (
          <Button variant="outline" className="w-full" onClick={() => { setError(null); void loadDetails(); }}>Try again</Button>
        )}
      </section>
    </main>
  );
}
