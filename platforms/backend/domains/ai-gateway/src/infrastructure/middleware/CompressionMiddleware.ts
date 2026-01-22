import { createGzip } from "zlib";
import { IncomingMessage, ServerResponse } from "http";

/**
 * CompressionMiddleware - Adds gzip compression to HTTP responses
 */

class CompressionMiddleware {
  /**
   * Middleware function to compress responses
   * @param req Incoming request
   * @param res Server response
   * @param next Next middleware function
   */
  static compress(req: IncomingMessage, res: ServerResponse, next: Function): void {
    // Check if client accepts gzip encoding
    const acceptEncoding = req.headers['accept-encoding'];
    if (!acceptEncoding || !acceptEncoding.includes('gzip')) {
      return next();
    }

    // Override response methods to enable compression
    const originalWrite = res.write;
    const originalEnd = res.end;
    const gzip = createGzip();

    // Set headers for compressed response
    res.setHeader('Content-Encoding', 'gzip');
    res.removeHeader('Content-Length');

    // Pipe response through gzip
    gzip.pipe(res);

    // Override write method
    res.write = function(chunk: any, encoding?: any, callback?: any) {
      if (chunk) {
        return gzip.write(chunk, encoding, callback);
      }
      if (callback) callback();
      return true;
    };

    // Override end method
    res.end = function(chunk?: any, encoding?: any, callback?: any) {
      if (chunk) {
        gzip.write(chunk, encoding);
      }
      gzip.end();
      return originalEnd.call(this, undefined, encoding, callback);
    };

    next();
  }
}

export default CompressionMiddleware;