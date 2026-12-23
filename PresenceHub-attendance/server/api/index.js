import app from "../dist/app.js";

// Vercel rewrites every incoming path to /api before invoking this function.
// Restore the original request path so Express routes (mounted under /api/v1/...)
// can match correctly.
export default (req, res) => {
  const originalUrl = req.headers['x-vercel-original-url'];
  if (originalUrl && req.url === '/api') {
    req.url = originalUrl;
  }
  return app(req, res);
};