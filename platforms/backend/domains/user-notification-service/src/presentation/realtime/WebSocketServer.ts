import * as WebSocket from 'ws';
import { Notification } from '../../domain/models/Notification';

export class WebSocketServer {
  private wss: WebSocket.Server;
  private userConnections: Map<string, Set<WebSocket>> = new Map();

  constructor(server: any) {
    this.wss = new WebSocket.Server({ server });
    this.initialize();
  }

  private initialize() {
    this.wss.on('connection', (ws: WebSocket, request) => {
      // Extract user ID from JWT token in the request
      const userId = this.extractUserIdFromRequest(request);
      
      if (userId) {
        // Add the connection to the user's connections
        if (!this.userConnections.has(userId)) {
          this.userConnections.set(userId, new Set());
        }
        this.userConnections.get(userId)!.add(ws);
        
        // Send a welcome message
        ws.send(JSON.stringify({
          type: 'welcome',
          message: 'Connected to notification service'
        }));
        
        // Handle incoming messages
        ws.on('message', (message: string) => {
          try {
            const data = JSON.parse(message);
            this.handleMessage(userId, data, ws);
          } catch (error) {
            ws.send(JSON.stringify({
              type: 'error',
              message: 'Invalid message format'
            }));
          }
        });
        
        // Handle connection close
        ws.on('close', () => {
          this.removeConnection(userId, ws);
        });
        
        // Handle errors
        ws.on('error', (error) => {
          console.error('WebSocket error for user', userId, error);
          this.removeConnection(userId, ws);
        });
      } else {
        // Close connection if user ID is not provided
        ws.close();
      }
    });
  }

  private extractUserIdFromRequest(request: any): string | null {
    // In a real implementation, we would extract the user ID from the JWT token
    // This is a simplified version for demonstration
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      // Here we would verify the JWT token and extract the user ID
      // For now, we'll return a placeholder
      return 'user-id-from-token';
    }
    return null;
  }

  private handleMessage(userId: string, data: any, ws: WebSocket) {
    switch (data.type) {
      case 'subscribe':
        // Client wants to subscribe to notifications
        ws.send(JSON.stringify({
          type: 'subscribed',
          message: 'Subscribed to notifications'
        }));
        break;
      case 'unsubscribe':
        // Client wants to unsubscribe from notifications
        ws.send(JSON.stringify({
          type: 'unsubscribed',
          message: 'Unsubscribed from notifications'
        }));
        break;
      default:
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Unknown message type'
        }));
    }
  }

  private removeConnection(userId: string, ws: WebSocket) {
    const userConnections = this.userConnections.get(userId);
    if (userConnections) {
      userConnections.delete(ws);
      if (userConnections.size === 0) {
        this.userConnections.delete(userId);
      }
    }
  }

  // Send a notification to a specific user
  public sendNotificationToUser(userId: string, notification: Notification) {
    const userConnections = this.userConnections.get(userId);
    if (userConnections) {
      const message = JSON.stringify({
        type: 'notification',
        data: notification
      });
      
      userConnections.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(message);
        }
      });
    }
  }

  // Send a notification to all connected users
  public broadcastNotification(notification: Notification) {
    const message = JSON.stringify({
      type: 'notification',
      data: notification
    });
    
    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  // Close all connections
  public close() {
    this.wss.close();
  }
}