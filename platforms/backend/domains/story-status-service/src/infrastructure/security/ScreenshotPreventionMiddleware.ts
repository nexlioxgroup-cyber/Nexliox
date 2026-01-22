import { FastifyReply, FastifyRequest } from 'fastify';

/**
 * Middleware to prevent screenshots of sensitive content
 * This middleware adds HTTP headers that help prevent screenshots
 * and implements basic client-side prevention techniques
 */
export class ScreenshotPreventionMiddleware {
  /**
   * Add security headers to prevent screenshots
   */
  static addSecurityHeaders(reply: FastifyReply): void {
    // Add security headers to prevent screenshots
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('X-XSS-Protection', '1; mode=block');
    reply.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    
    // Add Content Security Policy to prevent unauthorized content injection
    reply.header('Content-Security-Policy', 
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: blob: https:; " +
      "font-src 'self' data:; " +
      "connect-src 'self'; " +
      "media-src 'self' blob: https:; " +
      "frame-ancestors 'none'; " +
      "object-src 'none'; " +
      "base-uri 'self';"
    );
  }

  /**
   * Add screenshot prevention meta tags to HTML responses
   */
  static addMetaTags(html: string): string {
    const metaTags = `
      <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
      <meta name="apple-mobile-web-app-capable" content="yes">
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
      <meta name="format-detection" content="telephone=no">
      <meta name="msapplication-tap-highlight" content="no">
    `;
    
    // Insert meta tags into the head section
    return html.replace('</head>', `${metaTags}</head>`);
  }

  /**
   * Apply screenshot prevention techniques to the response
   */
  static async preventScreenshots(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    // Add security headers
    this.addSecurityHeaders(reply);
    
    // For HTML responses, add meta tags
    const contentType = reply.getHeader('content-type');
    if (contentType && typeof contentType === 'string' && contentType.includes('text/html')) {
      // Modify HTML content to include screenshot prevention
      const send = reply.send.bind(reply);
      reply.send = function (data: any) {
        if (typeof data === 'string') {
          data = ScreenshotPreventionMiddleware.addMetaTags(data);
        }
        return send(data);
      };
    }
  }

  /**
   * Client-side JavaScript to prevent screenshots
   * This should be included in the frontend application
   */
  static getClientSidePreventionScript(): string {
    return `
      // Disable right-click context menu
      document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        return false;
      });
      
      // Disable common screenshot shortcuts
      document.addEventListener('keydown', function(e) {
        // Prevent Print Screen
        if (e.key === 'PrintScreen') {
          navigator.clipboard.writeText('');
          e.preventDefault();
          return false;
        }
        
        // Prevent Ctrl+Shift+I (DevTools)
        if (e.ctrlKey && e.shiftKey && e.key === 'I') {
          e.preventDefault();
          return false;
        }
        
        // Prevent Ctrl+Shift+J (Console)
        if (e.ctrlKey && e.shiftKey && e.key === 'J') {
          e.preventDefault();
          return false;
        }
        
        // Prevent Ctrl+U (View Source)
        if (e.ctrlKey && e.key === 'u') {
          e.preventDefault();
          return false;
        }
        
        // Prevent F12 (DevTools)
        if (e.key === 'F12') {
          e.preventDefault();
          return false;
        }
      });
      
      // Detect screenshot attempts using visibility change
      let isScreenshot = false;
      document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
          isScreenshot = true;
        }
      });
      
      // Blur content when screenshot is detected
      setInterval(function() {
        if (isScreenshot) {
          document.body.style.filter = 'blur(20px)';
          setTimeout(function() {
            document.body.style.filter = 'none';
            isScreenshot = false;
          }, 1000);
        }
      }, 100);
    `;
  }
}

// Fastify plugin registration
export const screenshotPreventionPlugin = async (fastify: any, opts: any) => {
  fastify.addHook('onSend', async (request: FastifyRequest, reply: FastifyReply, payload: any) => {
    await ScreenshotPreventionMiddleware.preventScreenshots(request, reply);
    return payload;
  });
};