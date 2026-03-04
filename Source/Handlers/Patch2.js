function FixBodyMiddleware(req, _res, next) {
  const fixed = tryFixBody(req);
  if (fixed) req.body = fixed;
  next();
}