import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Smartphone,
  Building2,
  Loader2,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";
import { ContentPage } from "@/components/site/content-page";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/site-config";
import {
  publicRepaymentApi,
  type CompanyPaymentInfo,
} from "@/lib/public-repayment-api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/repayment")({
  head: () =>
    pageHead(
      "Loan Repayment",
      "Pay InstantRupiya via UPI QR or bank transfer, or verify with PAN and OTP to repay online."
    ),
  validateSearch: (search: Record<string, unknown>) => ({
    txnid: typeof search.txnid === "string" ? search.txnid : undefined,
    status: typeof search.status === "string" ? search.status : undefined,
  }),
  component: RepaymentPage,
});

type Step = "pan" | "otp" | "loans" | "result";

const SESSION_KEY = "ir_public_repayment_token";

function formatInr(value: unknown) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  return `₹${num.toLocaleString("en-IN")}`;
}

function CopyField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-border/70 bg-background/70 px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 break-all font-semibold text-secondary">{value}</p>
      </div>
      <button
        type="button"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border/80 text-muted-foreground hover:bg-muted"
        aria-label={`Copy ${label}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          } catch {
            /* ignore */
          }
        }}
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}

function CompanyPayBlock({ info }: { info: CompanyPaymentInfo | null }) {
  return (
    <div className="rounded-3xl border border-primary/20 bg-card p-6 sm:p-8 shadow-sm">
      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
        <Smartphone className="h-3.5 w-3.5" />
        Pay by UPI or bank transfer
      </div>
      <h2 className="mt-2 text-xl font-bold tracking-tight text-secondary sm:text-2xl">
        Scan QR or transfer directly
      </h2>
      <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
        Use either QR below, or pay to our UPI ID / bank account. Always put your loan account
        number in the transfer remarks.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <figure className="rounded-2xl border border-border/70 bg-white p-3 text-center">
            <img
              src="/1.png"
              alt="InstantRupiya repayment QR code 1"
              className="mx-auto h-auto w-full max-w-[200px] object-contain"
              loading="eager"
            />
            <figcaption className="mt-2 text-xs font-medium text-muted-foreground">QR 1</figcaption>
          </figure>
          <figure className="rounded-2xl border border-border/70 bg-white p-3 text-center">
            <img
              src="/2.jpeg"
              alt="InstantRupiya repayment QR code 2"
              className="mx-auto h-auto w-full max-w-[200px] object-contain"
              loading="eager"
            />
            <figcaption className="mt-2 text-xs font-medium text-muted-foreground">QR 2</figcaption>
          </figure>
        </div>

        <div className="space-y-3">
          {!info ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading account details…
            </div>
          ) : (
            <>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Building2 className="h-3.5 w-3.5" />
                Account details
              </div>
              <CopyField label="UPI ID" value={info.upiId} />
              <CopyField label="Account name" value={info.accountName} />
              <CopyField label="Bank" value={info.bankName} />
              <CopyField label="Account number" value={info.accountNumber} />
              <CopyField label="IFSC" value={info.ifscCode} />
              {info.branchName ? <CopyField label="Branch" value={info.branchName} /> : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function RepaymentPage() {
  const search = Route.useSearch();
  const [step, setStep] = useState<Step>("pan");
  const [pan, setPan] = useState("");
  const [otp, setOtp] = useState("");
  const [lookupSessionId, setLookupSessionId] = useState("");
  const [mobileMasked, setMobileMasked] = useState("");
  const [token, setToken] = useState(() =>
    typeof window !== "undefined" ? sessionStorage.getItem(SESSION_KEY) || "" : ""
  );
  const [loans, setLoans] = useState<Array<Record<string, unknown>>>([]);
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Record<string, unknown> | null>(null);
  const [polling, setPolling] = useState(false);
  const [companyInfo, setCompanyInfo] = useState<CompanyPaymentInfo | null>(null);
  const [payModes, setPayModes] = useState<Record<string, "full" | "part">>({});
  const [partAmounts, setPartAmounts] = useState<Record<string, string>>({});

  const activeLoans = useMemo(
    () => loans.filter((l) => String(l.status) === "disbursed" || Number(l.outstandingAmount) > 0),
    [loans]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await publicRepaymentApi.getCompanyPaymentInfo();
        if (!cancelled) {
          setCompanyInfo(data);
          if (typeof data.onlinePaymentEnabled === "boolean") {
            setOnlinePaymentEnabled(data.onlinePaymentEnabled);
          }
        }
      } catch {
        if (!cancelled) {
          setCompanyInfo({
            bankName: "Bank of Baroda",
            accountName: "Aarsh Fincon Limited",
            accountNumber: "16200500005219",
            ifscCode: "BARB0UDARAJ",
            branchName: "Market Yard",
            upiId: "akmef70147219@barodampay",
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    sessionStorage.setItem(SESSION_KEY, token);
  }, [token]);

  useEffect(() => {
    if (!search.txnid || !token) return;
    let cancelled = false;
    setStep("result");
    setPolling(true);
    setError("");
    (async () => {
      for (let i = 0; i < 12 && !cancelled; i += 1) {
        try {
          const data = await publicRepaymentApi.receipt(token, search.txnid!);
          if (cancelled) return;
          setReceipt(data as Record<string, unknown>);
          if (
            ["success", "failed", "initiation_failed", "verification_failed"].includes(
              String(data.status || "").toLowerCase()
            )
          ) {
            setPolling(false);
            return;
          }
        } catch {
          // keep polling until timeout
        }
        await new Promise((r) => setTimeout(r, 2500));
      }
      if (!cancelled) {
        setPolling(false);
        setError("Payment status is still confirming. Refresh in a minute or check with support.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [search.txnid, token]);

  const handlePan = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await publicRepaymentApi.lookupPan(pan.trim().toUpperCase());
      setLookupSessionId(data.lookupSessionId);
      setMobileMasked(data.mobileMasked);
      await publicRepaymentApi.sendOtp(data.lookupSessionId);
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "PAN lookup failed");
    } finally {
      setBusy(false);
    }
  };

  const handleOtp = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await publicRepaymentApi.verifyOtp(lookupSessionId, otp.trim());
      setToken(data.repaymentToken);
      const loanData = await publicRepaymentApi.listLoans(data.repaymentToken);
      setLoans(loanData.loans || []);
      setOnlinePaymentEnabled(Boolean(loanData.onlinePaymentEnabled));
      setStep("loans");
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed");
    } finally {
      setBusy(false);
    }
  };

  const handlePay = async (loan: Record<string, unknown>) => {
    const nextEmi = loan.nextEmi as {
      repaymentId?: number;
      totalPayable?: number;
      amount?: number;
    } | null;
    const repaymentId = Number(nextEmi?.repaymentId);
    const applicationId = Number(loan.applicationId);
    const loanKey = String(applicationId);
    const mode = payModes[loanKey] || "full";
    const maxPayable = Number(nextEmi?.totalPayable ?? loan.outstandingAmount ?? 0);

    if (!token || !repaymentId || !applicationId) {
      setError("No open EMI available for online payment on this loan.");
      return;
    }

    let customAmount: number | undefined;
    if (mode === "part") {
      customAmount = Number(partAmounts[loanKey]);
      if (!Number.isFinite(customAmount) || customAmount <= 0) {
        setError("Enter a valid part payment amount greater than ₹0.");
        return;
      }
      if (maxPayable > 0 && customAmount > maxPayable) {
        setError(`Part payment cannot exceed payable amount ${formatInr(maxPayable)}.`);
        return;
      }
    }

    setBusy(true);
    setError("");
    try {
      const data = await publicRepaymentApi.pay(token, {
        applicationId,
        repaymentId,
        mode,
        ...(mode === "part" ? { amount: customAmount } : {}),
      });
      if (!data.paymentUrl) throw new Error("Payment URL missing");
      sessionStorage.setItem("ir_public_repayment_txnid", data.txnid);
      window.location.href = data.paymentUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment");
      setBusy(false);
    }
  };

  return (
    <ContentPage
      title="Loan Repayment"
      intro="Pay with UPI QR or bank transfer using the details below, or verify with PAN and OTP to pay online. Online success is confirmed only after our server verifies the payment."
      apply={false}
    >
      <div className="space-y-10">
        <CompanyPayBlock info={companyInfo} />

        <div className="rounded-3xl border border-primary/25 bg-card p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              Look up your loan
            </div>
            {onlinePaymentEnabled && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Instant Easebuzz Online Payment · Auto-updated
              </span>
            )}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Verify with PAN and OTP to see exact principal, penalty, and payable amounts
            {onlinePaymentEnabled
              ? " — then pay full or part amount online via Easebuzz (UPI, Cards, NetBanking) with instant confirmation."
              : ". Use UPI / QR / bank transfer above to pay."}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {[
              { id: "pan", label: "PAN" },
              { id: "otp", label: "OTP" },
              { id: "loans", label: "Loans" },
              { id: "result", label: "Status" },
            ].map((s, i) => (
              <span key={s.id} className="inline-flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1",
                    step === s.id ? "bg-primary text-primary-foreground" : "bg-muted"
                  )}
                >
                  {s.label}
                </span>
                {i < 3 && <ArrowRight className="h-3 w-3 opacity-40" />}
              </span>
            ))}
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === "pan" && (
            <div className="mt-6 max-w-md space-y-4">
              <label className="block text-sm font-medium text-secondary">
                Enter PAN linked to your loan
                <input
                  value={pan}
                  onChange={(e) => setPan(e.target.value.toUpperCase())}
                  maxLength={10}
                  placeholder="ABCDE1234F"
                  className="mt-2 h-11 w-full rounded-xl border bg-background px-3 font-mono tracking-wider uppercase"
                />
              </label>
              <Button
                className="h-11 rounded-full px-6"
                disabled={busy || pan.trim().length !== 10}
                onClick={handlePan}
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Continue"}
              </Button>
            </div>
          )}

          {step === "otp" && (
            <div className="mt-6 max-w-md space-y-4">
              <p className="text-sm text-muted-foreground">
                OTP sent to registered mobile <strong className="text-secondary">{mobileMasked}</strong>
              </p>
              <label className="block text-sm font-medium text-secondary">
                Enter OTP
                <input
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  maxLength={6}
                  className="mt-2 h-11 w-full rounded-xl border bg-background px-3 font-mono tracking-[0.3em]"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button
                  className="h-11 rounded-full px-6"
                  disabled={busy || otp.length < 4}
                  onClick={handleOtp}
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify OTP"}
                </Button>
                <Button
                  variant="outline"
                  className="h-11 rounded-full"
                  disabled={busy}
                  onClick={() => handlePan()}
                >
                  Resend OTP
                </Button>
              </div>
            </div>
          )}

          {step === "loans" && (
            <div className="mt-6 space-y-4">
              {activeLoans.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No active loans found for this PAN. You can still pay using the UPI QR or bank
                  details above.
                </p>
              ) : (
                activeLoans.map((loan) => {
                  const loanKey = String(loan.applicationId);
                  const nextEmi = (loan.nextEmi || null) as {
                    repaymentId?: number;
                    amount?: number;
                    emiAmount?: number;
                    penaltyAmount?: number;
                    paidSoFar?: number;
                    totalPayable?: number;
                    daysOverdue?: number;
                    isOverdue?: boolean;
                    dueDate?: string;
                  } | null;
                  const mode = payModes[loanKey] || "full";
                  const totalPayable = Number(nextEmi?.totalPayable ?? loan.outstandingAmount ?? 0);
                  const penaltyAmt = Number(nextEmi?.penaltyAmount || 0);
                  const paidSoFar = Number(nextEmi?.paidSoFar || 0);
                  const emiAmt = Number(nextEmi?.emiAmount ?? nextEmi?.amount ?? 0);
                  const payNowAmount = mode === "part" ? Number(partAmounts[loanKey] || 0) : totalPayable;

                  return (
                    <div
                      key={loanKey}
                      className="rounded-2xl border border-border/70 bg-background/60 p-5 sm:p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                            {String(loan.applicationRef || loan.loanAccountNumber || loan.applicationId)}
                          </p>
                          <h3 className="mt-1 text-lg font-bold text-secondary">
                            {String(loan.customerName || "Loan account")}
                          </h3>
                          <p className="mt-1 text-sm text-muted-foreground capitalize">
                            Status: {String(loan.status || "").replace(/_/g, " ")}
                            {nextEmi?.isOverdue && Number(nextEmi?.daysOverdue || 0) > 0 ? (
                              <span className="ml-2 inline-flex rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold normal-case text-rose-700">
                                {nextEmi.daysOverdue}d overdue
                              </span>
                            ) : null}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Total payable</p>
                          <p className="text-2xl font-extrabold text-secondary tabular-nums">
                            {formatInr(totalPayable)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 rounded-xl border border-border/60 bg-muted/20 p-3.5 text-sm sm:grid-cols-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Loan amount</p>
                          <p className="mt-0.5 font-semibold tabular-nums">{formatInr(loan.loanAmount)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">EMI amount</p>
                          <p className="mt-0.5 font-semibold tabular-nums">{nextEmi ? formatInr(emiAmt) : "—"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Late penalty</p>
                          <p className={cn("mt-0.5 font-semibold tabular-nums", penaltyAmt > 0 && "text-rose-700")}>
                            {penaltyAmt > 0 ? formatInr(penaltyAmt) : "₹0"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Already paid</p>
                          <p className={cn("mt-0.5 font-semibold tabular-nums", paidSoFar > 0 && "text-emerald-700")}>
                            {paidSoFar > 0 ? formatInr(paidSoFar) : "₹0"}
                          </p>
                        </div>
                      </div>

                      {onlinePaymentEnabled && nextEmi ? (
                        <div className="space-y-3 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPayModes((prev) => ({ ...prev, [loanKey]: "full" }))}
                              className={cn(
                                "rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
                                mode === "full"
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-background text-secondary hover:bg-muted"
                              )}
                            >
                              Full payment ({formatInr(totalPayable)})
                            </button>
                            <button
                              type="button"
                              onClick={() => setPayModes((prev) => ({ ...prev, [loanKey]: "part" }))}
                              className={cn(
                                "rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors",
                                mode === "part"
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-background text-secondary hover:bg-muted"
                              )}
                            >
                              Part payment
                            </button>
                          </div>

                          {mode === "part" && (
                            <div className="max-w-xs">
                              <label className="block text-xs font-medium text-muted-foreground">
                                Enter amount to pay (max {formatInr(totalPayable)})
                                <input
                                  type="number"
                                  min="1"
                                  max={totalPayable}
                                  step="any"
                                  inputMode="decimal"
                                  value={partAmounts[loanKey] || ""}
                                  onChange={(e) =>
                                    setPartAmounts((prev) => ({ ...prev, [loanKey]: e.target.value }))
                                  }
                                  placeholder="e.g. 2000"
                                  className="mt-1.5 h-10 w-full rounded-xl border bg-background px-3 text-sm font-semibold tabular-nums"
                                />
                              </label>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-3">
                            <Button
                              className="h-11 rounded-full px-6"
                              disabled={busy || (mode === "part" && !(payNowAmount > 0))}
                              onClick={() => handlePay(loan)}
                            >
                              {busy ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  Pay {payNowAmount > 0 ? formatInr(payNowAmount) : ""} via Easebuzz
                                  <ArrowRight className="ml-1.5 h-4 w-4" />
                                </>
                              )}
                            </Button>
                            <span className="text-xs text-muted-foreground">
                              UPI, Debit/Credit Card &amp; NetBanking · Instant update
                            </span>
                          </div>
                        </div>
                      ) : !onlinePaymentEnabled ? (
                        <p className="rounded-xl border border-border/70 bg-muted/40 px-3.5 py-3 text-sm text-muted-foreground">
                          Use UPI / QR / bank transfer above — online checkout is currently unavailable.
                        </p>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {step === "result" && (
            <div className="mt-6 max-w-lg space-y-3">
              {polling && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Confirming payment with the bank…
                </div>
              )}
              {receipt && String(receipt.status) === "success" && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    <h3 className="font-bold">Payment confirmed</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-sm text-emerald-950">
                    <div>
                      <p className="text-xs text-emerald-700">Amount paid</p>
                      <p className="font-bold tabular-nums">{formatInr(receipt.amount)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-emerald-700">Transaction ID</p>
                      <p className="font-mono text-xs font-semibold break-all">{String(receipt.txnid)}</p>
                    </div>
                    {receipt.utrNumber ? (
                      <div className="col-span-2">
                        <p className="text-xs text-emerald-700">Bank / Easebuzz UTR</p>
                        <p className="font-mono text-xs font-semibold break-all">{String(receipt.utrNumber)}</p>
                      </div>
                    ) : null}
                  </div>
                  <p className="pt-1 text-xs text-emerald-800">
                    This payment has been verified and updated in your InstantRupiya loan account.
                  </p>
                </div>
              )}
              {receipt && String(receipt.status) !== "success" && !polling && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
                  Payment status: <strong>{String(receipt.status)}</strong>. If money was
                  deducted, it will reflect after bank confirmation.
                </div>
              )}
              <Button asChild variant="outline" className="rounded-full">
                <Link to="/repayment">Start another repayment</Link>
              </Button>
            </div>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-2xl border border-border/60 bg-muted/30 p-4 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          You can pay by UPI/QR/bank transfer above, or online via Easebuzz. Browser redirects
          alone never mark a loan paid — InstantRupiya confirms online status from the payment
          gateway callback.
        </div>
      </div>
    </ContentPage>
  );
}
