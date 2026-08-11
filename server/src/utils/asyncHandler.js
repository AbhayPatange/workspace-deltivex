/**
 * Wraps an async Express handler so any thrown error or rejected promise
 * is forwarded to next(err) -> errorHandler, instead of crashing the
 * process or hanging the request. Every controller in this app is async,
 * so every route registration goes through this.
 */
export function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
