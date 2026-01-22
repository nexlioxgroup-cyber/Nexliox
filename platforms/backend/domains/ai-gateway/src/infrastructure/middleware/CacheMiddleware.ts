/**
 * CacheMiddleware - Adds HTTP caching headers to responses for static content
 */

class CacheMiddleware {
  /**
   * Middleware function to add caching headers
   * @param req Incoming request
   * @param res Server response
   * @param next Next middleware function
   */
  static cacheStaticContent(req: any, res: any, next: Function): void {
    // Define cache durations for different content types
    const cacheDurations = {
      '/health': 5, // 5 seconds for health checks
      '/ai/models': 300, // 5 minutes for model lists
      '/': 3600, // 1 hour for root endpoint
    };

    // Get the request path
    const path = req.url;

    // Set cache headers if path matches
    if (cacheDurations[path as keyof typeof cacheDurations]) {
      const maxAge = cacheDurations[path as keyof typeof cacheDurations];
      
      // Set cache control headers
      res.header('Cache-Control', `public, max-age=${maxAge}`);
      res.header('Expires', new Date(Date.now() + maxAge * 1000).toUTCString());
    }

    next();
  }

  /**
   * Middleware function to add caching headers for specific routes
   * @param maxAge Cache duration in seconds
   */
  static cache(maxAge: number): Function {
    return function(req: any, res: any, next: Function): void {
      // Set cache control headers
      res.header('Cache-Control', `public, max-age=${maxAge}`);
      res.header('Expires', new Date(Date.now() + maxAge * 1000).toUTCString());
      
      next();
    };
  }
}

export default CacheMiddleware;