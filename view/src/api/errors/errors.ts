import { isAxiosError } from 'axios';

interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error: string;
}

export function getErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return 'Não foi possível conectar ao servidor.';
    }

    const { message } = error.response.data;

    return Array.isArray(message) ? message.join(', ') : message;
  }

  return 'Erro inesperado. Tente novamente.';
}
