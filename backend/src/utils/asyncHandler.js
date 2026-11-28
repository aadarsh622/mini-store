// Wraps an async Express handler so a rejected promise always reaches
// errorMiddleware, even when the handler forgets its own try/catch.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const wrapHandlers = (handlers) =>
  Object.fromEntries(
    Object.entries(handlers).map(([name, handler]) => [
      name,
      typeof handler === 'function' ? asyncHandler(handler) : handler,
    ])
  );

module.exports = { asyncHandler, wrapHandlers };
