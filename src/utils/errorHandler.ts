import axios from 'axios';



export function extractErrorMessage(
    error: unknown,
    defaultMessage = 'An error occurred'
): string {
    if (axios.isAxiosError(error)) {

        if (typeof error.response?.data === 'string') {
            return error.response.data;
        }
        return error.response?.data?.message || error.message || defaultMessage;
    }

    if (error instanceof Error) {
        return error.message;
    }

    return defaultMessage;
}

