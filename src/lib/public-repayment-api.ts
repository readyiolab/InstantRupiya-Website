const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) ||
  "https://api.instantrupiya.com/api/v1";

type ApiEnvelope<T> = { status: number; message?: string; data?: T };

async function postJson<T>(path: string, body: Record<string, unknown>, token?: string | null) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as ApiEnvelope<T>;
  if (!res.ok || json.status !== 1) {
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json.data as T;
}

async function getJson<T>(path: string, token?: string | null) {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { method: "GET", headers });
  const json = (await res.json().catch(() => ({}))) as ApiEnvelope<T>;
  if (!res.ok || json.status !== 1) {
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json.data as T;
}

export type CompanyPaymentInfo = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
  upiId: string;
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
    }>(`/public/repayment/receipt/${encodeURIComponent(txnid)}`, token),
};
