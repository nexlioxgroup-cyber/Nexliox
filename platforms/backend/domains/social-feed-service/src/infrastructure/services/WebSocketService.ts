import { WebSocketServer, WebSocket } from 'ws';
import { FastifyInstance } from 'fastify';
import { Post } from '../../domain/models/Post';
import { IncomingMessage } from 'http';

export class WebSocketService {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, Set<string>> = new Map(); // userId -> Set of socketIds
  private sockets: Map<string, WebSocket> = new Map(); // socketId -> WebSocket

  constructor() {}

  initialize(server: FastifyInstance): void {
    // Initialize WebSocket server
    this.wss = new WebSocketServer({ server: server.server, path: '/ws' });
    
    this.wss.on('connection', (ws: WebSocket, request: IncomingMessage) => {
      const userId = this.extractUserIdFromRequest(request);
      const socketId = this.generateSocketId();
      
      // Store the connection
      this.sockets.set(socketId, ws);
      
      // Add to user's connections
      if (!this.clients.has(userId)) {
        this.clients.set(userId, new Set());
      }
      this.clients.get(userId)!.add(socketId);
      
      // Handle incoming messages
      ws.on('message', (message: string) => {
        try {
          const data = JSON.parse(message);
          this.handleMessage(userId, data, ws);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      });
      
      // Handle connection close
      ws.on('close', () => {
        this.handleDisconnect(socketId, userId);
      });
      
      // Send connection confirmation
      ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket connection established' }));
    });
    
    console.log('WebSocket service initialized');
  }
  
  private extractUserIdFromRequest(request: IncomingMessage): string {
    // Extract user ID from JWT token in the request
    // This is a simplified implementation - in a real system, you would verify the token
    try {
      const authHeader = request.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        // In a real implementation, you would decode and verify the JWT token
        // For now, we'll just return a placeholder
        return 'user-' + token.substring(0, 8);
      }
    } catch (error) {
      console.error('Error extracting user ID from request:', error);
    }
    
    return 'anonymous';
  }
  
  private generateSocketId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }
  
  private handleMessage(userId: string, data: any, ws: WebSocket): void {
    switch (data.type) {
      case 'subscribe':
        this.handleSubscribe(userId, data, ws);
        break;
      case 'unsubscribe':
        this.handleUnsubscribe(userId, data, ws);
        break;
      default:
        ws.send(JSON.stringify({ type: 'error', message: 'Unknown message type' }));
    }
  }
  
  private handleSubscribe(userId: string, data: any, ws: WebSocket): void {
    const { feedType, targetId } = data;
    
    if (!feedType || !targetId) {
      ws.send(JSON.stringify({ type: 'error', message: 'Missing feedType or targetId' }));
      return;
    }
    
    // In a real implementation, you would store subscription information
    // For now, we'll just acknowledge the subscription
    ws.send(JSON.stringify({ 
      type: 'subscribed', 
      feedType, 
      targetId,
      message: `Subscribed to ${feedType} feed for ${targetId}` 
    }));
  }
  
  private handleUnsubscribe(userId: string, data: any, ws: WebSocket): void {
    const { feedType, targetId } = data;
    
    if (!feedType || !targetId) {
      ws.send(JSON.stringify({ type: 'error', message: 'Missing feedType or targetId' }));
      return;
    }
    
    // In a real implementation, you would remove subscription information
    // For now, we'll just acknowledge the unsubscription
    ws.send(JSON.stringify({ 
      type: 'unsubscribed', 
      feedType, 
      targetId,
      message: `Unsubscribed from ${feedType} feed for ${targetId}` 
    }));
  }
  
  private handleDisconnect(socketId: string, userId: string): void {
    // Remove socket from connections
    this.sockets.delete(socketId);
    
    // Remove from user's connections
    if (this.clients.has(userId)) {
      this.clients.get(userId)!.delete(socketId);
      if (this.clients.get(userId)!.size === 0) {
        this.clients.delete(userId);
      }
    }
    
    console.log(`WebSocket disconnected: ${socketId} for user: ${userId}`);
  }
  
  // Method to broadcast a new post to relevant users
  broadcastNewPost(post: Post): void {
    if (!this.wss) return;
    
    // In a real implementation, you would determine which users should receive this post
    // based on their subscriptions, followers, etc.
    // For now, we'll broadcast to all connected clients
    
    const message = JSON.stringify({
      type: 'new_post',
      data: post
    });
    
    this.sockets.forEach((ws) => {
      try {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      } catch (error) {
        console.error('Error sending WebSocket message:', error);
      }
    });
  }
  
  // Method to broadcast a new comment to relevant users
  broadcastNewComment(comment: any): void {
    if (!this.wss) return;
    
    const message = JSON.stringify({
      type: 'new_comment',
      data: comment
    });
    
    this.sockets.forEach((ws) => {
      try {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      } catch (error) {
        console.error('Error sending WebSocket message:', error);
      }
    });
  }
  
  // Method to broadcast a new like to relevant users
  broadcastNewLike(like: any): void {
    if (!this.wss) return;
    
    const message = JSON.stringify({
      type: 'new_like',
      data: like
    });
    
    this.sockets.forEach((ws) => {
      try {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      } catch (error) {
        console.error('Error sending WebSocket message:', error);
      }
    });
  }
}