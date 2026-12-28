const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) ||
  "https://api.instantrupiya.com/api/v1";

type ApiEnvelope<T> = { status: number; message?: string; data?: T };

async function requestJson<T>(
  method: "GET" | "POST",
  path: string,
  { body, token }: { body?: Record<string, unknown>; token?: string | null } = {}
) {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const json = (await res.json().catch(() => ({}))) as ApiEnvelope<T>;
  if (!res.ok || json.status !== 1) {
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json.data as T;
}

const postJson = <T,>(path: string, body: Record<string, unknown>, token?: string | null) =>
  requestJson<T>("POST", path, { body, token });

const getJson = <T,>(path: string, token?: string | null) =>
  requestJson<T>("GET", path, { token });

export type CompanyPaymentInfo = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
  upiId: string;
  onlinePaymentEnabled?: boolean;
};

export const publicRepaymentApi = {
  getCompanyPaymentInfo: () =>
    getJson<CompanyPaymentInfo>("/public/repayment/company-payment-info"),
  lookupPan: (pan: string) =>
    postJson<{ lookupSessionId: string; mobileMasked: string; customerNameMasked: string }>(
      "/public/repayment/pan/lookup",
      { pan }
    ),
  sendOtp: (lookupSessionId: string) =>
    postJson<{ lookupSessionId: string; mobileMasked: string; expiresIn: number }>(
      "/public/repayment/otp/send",
      { lookupSessionId }
    ),
  verifyOtp: (lookupSessionId: string, otp: string) =>
    postJson<{ repaymentToken: string; expiresIn: number; customerNameMasked: string }>(
      "/public/repayment/otp/verify",
      { lookupSessionId, otp }
    ),
  listLoans: (token: string) =>
    getJson<{ loans: Array<Record<string, unknown>>; onlinePaymentEnabled?: boolean }>(
      "/public/repayment/loans",
      token
    ),
  pay: (
    token: string,
    body: { applicationId: number; repaymentId: number; mode?: string; amount?: number }
  ) =>
    postJson<{ paymentUrl: string; txnid: string; amount: number }>(
      "/public/repayment/pay",
      body,
      token
    ),
  receipt: (token: string, txnid: string) =>
    getJson<{
      txnid: string;
      amount: number;
      status: string;
      paidAt?: string;
      easebuzzId?: string;
      utrNumber?: string | null;
    }>(`/public/repayment/receipt/${encodeURIComponent(txnid)}`, token),
};
