import axios from 'axios';

const AUTH_BASE = process.env.NEXT_PUBLIC_AUTH_API_BASE!;
const DEBTS_BASE = process.env.NEXT_PUBLIC_DEBTS_API_BASE!;
const USE_MOCKS = (process.env.NEXT_PUBLIC_USE_MOCKS || 'false').toLowerCase() === 'true';

export const api = axios.create({
  baseURL: DEBTS_BASE,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const authApi = axios.create({
  baseURL: AUTH_BASE,
});

export type LoginRequest = { email: string; password: string };
export type RegisterRequest = { email: string; password: string; fullName: string };
export type UserDto = { userId: string; email: string; fullName: string; role: string };
export type AuthResponse = { accessToken: string; expiresAt: string; user: UserDto };

export async function login(req: LoginRequest): Promise<AuthResponse> {
  if (USE_MOCKS) {
    return {
      accessToken: 'mock.jwt.token',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      user: {
        userId: '96cece1c-4e3e-4faf-a051-7afc003c04d2',
        email: req.email,
        fullName: 'Mock User',
        role: 'user',
      },
    };
  }
  const { data } = await authApi.post<AuthResponse>('/api/Auth/login', req);
  return data;
}

export async function register(req: RegisterRequest): Promise<AuthResponse> {
  if (USE_MOCKS) {
    return login({ email: req.email, password: req.password });
  }
  const { data } = await authApi.post<AuthResponse>('/api/Auth/register', req);
  return data;
}

export async function me(): Promise<UserDto> {
  if (USE_MOCKS) {
    return {
      userId: '96cece1c-4e3e-4faf-a051-7afc003c04d2',
      email: 'mock@user.com',
      fullName: 'Mock User',
      role: 'user',
    };
  }
  const { data } = await authApi.get<UserDto>('/api/Auth/me', {
    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken') || ''}` },
  });
  console.log('me data', data);
  return data;
}

export type DebtStatus = 0 | 1; // 0=Pending, 1=Paid
export type DebtDto = {
  id: number;
  userId: string;
  title: string;
  description?: string;
  amount: number;
  dueDate: string;
  status: DebtStatus;
};
export type DebtCreate = {
  userId: string;
  title: string;
  description?: string;
  amount: number;
  dueDate: string; 
};
export type DebtsSummary = { userId: string; totalPaid: number; pendingBalance: number };

export async function listDebts(userId: string, status?: DebtStatus): Promise<DebtDto[]> {
  if (USE_MOCKS) {
    const all: DebtDto[] = [
      { id: 1, userId, title: 'Credit Card', amount: 250, dueDate: new Date().toISOString(), status: 0 },
      { id: 2, userId, title: 'Loan Payment', amount: 500, dueDate: new Date().toISOString(), status: 1 },
    ];
    return typeof status === 'number' ? all.filter(d => d.status === status) : all;
  }
  const { data } = await api.get<DebtDto[]>(`/api/Debts/user/${userId}`, {
    params: { status },
  });
  return data;
}

export async function getDebt(id: number): Promise<DebtDto> {
  if (USE_MOCKS) {
    return { id, userId: '96ce...', title: 'Mock Debt', amount: 100, dueDate: new Date().toISOString(), status: 0 };
  }
  const { data } = await api.get<DebtDto>(`/api/Debts/${id}`);
  return data;
}

export async function createDebt(payload: DebtCreate): Promise<number> {
  if (USE_MOCKS) {
    return Math.floor(Math.random() * 10000);
  }
  const { data, status, headers } = await api.post(`/api/Debts`, payload);
  const loc = headers['location'] as string | undefined;
  if (loc) {
    const idStr = loc.split('/').pop();
    if (idStr) return parseInt(idStr, 10);
  }
  if (data?.id) return data.id as number;
  return 0;
}

export async function payDebt(id: number): Promise<void> {
  if (USE_MOCKS) return;
  await api.post(`/api/Debts/${id}/pay`);
}

export async function deleteDebt(id: number): Promise<void> {
  if (USE_MOCKS) return;
  await api.delete(`/api/Debts/${id}`);
}

export async function getSummary(userId: string): Promise<DebtsSummary> {
  if (USE_MOCKS) {
    return { userId, totalPaid: 500, pendingBalance: 250 };
  }
  const { data } = await api.get<DebtsSummary>(`/api/Debts/summary/${userId}`);
  return data;
}

export async function exportDebts(
  userId: string,
  status?: DebtStatus,
  format: 'csv' | 'json' = 'csv'
): Promise<Blob | string> {
  if (USE_MOCKS) {
    // Mock rápido: genera CSV o JSON sintético
    const sample = [
      { id: 1, userId, title: 'Mock A', amount: 120.5, dueDate: new Date().toISOString(), status: 0 },
      { id: 2, userId, title: 'Mock B', amount: 90,    dueDate: new Date().toISOString(), status: 1 },
    ];
    if (format === 'json') {
      return JSON.stringify(sample, null, 2);
    }
    const header = 'id,userId,title,amount,dueDate,status\n';
    const rows = sample
      .filter(x => (status === undefined ? true : x.status === status))
      .map(x => `${x.id},${x.userId},"${x.title.replace(/"/g, '""')}",${x.amount},${x.dueDate},${x.status}`)
      .join('\n');
    return new Blob([header + rows], { type: 'text/csv' });
  }

  const params = new URLSearchParams();
  params.set('format', format);
  if (status !== undefined) params.set('status', String(status));

  const url = `/api/Debts/export/${userId}?${params.toString()}`;

  if (format === 'csv') {
    const resp = await api.get(url, {
      responseType: 'blob',
      headers: { Accept: 'text/csv' },
    });
    return resp.data as Blob;
  } else {
    const resp = await api.get(url, {
      responseType: 'json',
      headers: { Accept: 'application/json' },
    });
    return JSON.stringify(resp.data, null, 2);
  }
}
