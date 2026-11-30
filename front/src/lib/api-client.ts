import { z } from 'zod';
import { ApiError } from '@/lib/api-error';
import { useSessionStore } from '@/stores/session-store';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333/api';
const LOGIN_PATH = '/login';
const NETWORK_ERROR_MESSAGE = 'Não foi possível conectar ao servidor';
const UNEXPECTED_RESPONSE_MESSAGE = 'Resposta inesperada do servidor.';

type QueryValue = string | boolean | undefined;
type Query = Record<string, QueryValue>;
type RequestOptions = {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  query?: Query | undefined;
  body?: unknown;
};

const errorEnvelopeSchema = z.object({
  success: z.literal(false),
  error: z.object({
    message: z.string(),
    details: z.array(z.string()).optional(),
  }),
});

function successEnvelopeSchema<T>(dataSchema: z.ZodType<T>): z.ZodType<T> {
  return z
    .object({ success: z.literal(true), data: dataSchema })
    .transform((envelope) => envelope.data);
}

function buildUrl(path: string, query: Query | undefined): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) search.set(key, String(value));
  }
  const queryString = search.toString();
  return `${API_BASE_URL}${path}${queryString ? `?${queryString}` : ''}`;
}

async function sendRequest(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError(0, NETWORK_ERROR_MESSAGE);
  }
}

async function readErrorResponse(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => undefined);
  const parsed = errorEnvelopeSchema.safeParse(body);
  if (!parsed.success) return new ApiError(response.status, UNEXPECTED_RESPONSE_MESSAGE);
  return new ApiError(response.status, parsed.data.error.message, parsed.data.error.details ?? []);
}

function handleUnauthorized(token: string | null): void {
  if (!token) return;
  useSessionStore.getState().clear();
  window.location.assign(LOGIN_PATH);
}

async function request<T>(
  schema: z.ZodType<T>,
  path: string,
  { method, query, body }: RequestOptions,
): Promise<T> {
  const { token } = useSessionStore.getState();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const response = await sendRequest(buildUrl(path, query), {
    method,
    headers,
    body: body === undefined ? null : JSON.stringify(body),
  });

  if (response.status === 401) handleUnauthorized(token);
  if (!response.ok) throw await readErrorResponse(response);

  // 204 não tem corpo: só é válido se o schema aceitar undefined (ex.: z.undefined()).
  if (response.status === 204) {
    const empty = schema.safeParse(undefined);
    if (!empty.success) throw new ApiError(response.status, UNEXPECTED_RESPONSE_MESSAGE);
    return empty.data;
  }

  const json: unknown = await response.json().catch(() => undefined);
  const parsed = successEnvelopeSchema(schema).safeParse(json);
  if (!parsed.success) throw new ApiError(response.status, UNEXPECTED_RESPONSE_MESSAGE);
  return parsed.data;
}

export const api = {
  get<T>(path: string, schema: z.ZodType<T>, query?: Query): Promise<T> {
    return request(schema, path, { method: 'GET', query });
  },
  post<T>(path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
    return request(schema, path, { method: 'POST', body });
  },
  patch<T>(path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
    return request(schema, path, { method: 'PATCH', body });
  },
  async delete(path: string): Promise<void> {
    await request(z.undefined(), path, { method: 'DELETE' });
  },
};
