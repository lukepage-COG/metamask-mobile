import Logger from './Logger';
import trackErrorAsAnalytics from './metrics/TrackError/trackErrorAsAnalytics';

const USER_REJECTED_ERRORS: readonly string[] = ['user rejected', 'user denied', 'user cancelled'];

const USER_REJECTED_ERROR_CODE = 4001;

// TODO: Replace with proper JSON-RPC types
interface RpcRequest {
  origin?: string;
  params?: unknown[];
  isMetamaskInternal?: boolean;
  [key: string]: unknown;
}

interface RpcResponse {
  error?: {
    message: string;
    code?: number;
    data?: unknown;
  };
  [key: string]: unknown;
}

export function createOriginMiddleware(opts: { origin: string }) {
  return function originMiddleware(
    req: RpcRequest,
    _: unknown,
    next: () => void,
  ) {
    req.origin = opts.origin;

    // web3-provider-engine compatibility
    // TODO:provider delete this after web3-provider-engine deprecation
    if (!req.params) {
      req.params = [];
    }

    next();
  };
}

export function containsUserRejectedError(errorMessage: string | undefined | null, errorCode?: number): boolean {
  try {
    if (!errorMessage || !(typeof errorMessage === 'string')) return false;

    const userRejectedErrorMessage = USER_REJECTED_ERRORS.some(
      (userRejectedError) =>
        errorMessage.toLowerCase().includes(userRejectedError.toLowerCase()),
    );

    if (userRejectedErrorMessage) return true;

    if (errorCode === USER_REJECTED_ERROR_CODE) return true;

    return false;
  } catch (e) {
    return false;
  }
}

export function createLoggerMiddleware(opts: { origin: string }) {
  return function loggerMiddleware(
    req: RpcRequest,
    res: RpcResponse,
    next: (cb: (cb: () => void) => void) => void,
  ) {
    next((cb: () => void) => {
      if (res.error) {
        const { error, ...resWithoutError } = res;
        if (error) {
          if (containsUserRejectedError(error.message, error.code)) {
            trackErrorAsAnalytics(
              `Error in RPC response: User rejected`,
              error.message,
            );
          } else {
            const errorParams: Record<string, unknown> = {
              message: 'Error in RPC response',
              orginalError: error,
              res: resWithoutError,
              req,
            };

            if (error.data) {
              errorParams.data = error.data;
            }

            Logger.error(error, errorParams);
          }
        }
      }
      if (req.isMetamaskInternal) {
        return;
      }
      Logger.log(`RPC (${opts.origin}):`, req, '->', res);
      cb();
    });
  };
}
