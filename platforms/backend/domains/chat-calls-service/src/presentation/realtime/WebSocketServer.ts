import WebSocket from "ws";
import { Message } from "../../domain/models/Message";
import { Conversation } from "../../domain/models/Conversation";

export interface WebSocketMessage {
  type: string;
  data?: any;
  messageId?: string;
  conversationId?: string;
  userId?: string;
}

export class WebSocketServer {
  private wss: WebSocket.Server;
  private userConnections: Map<string, Set<WebSocket>> = new Map();
  private conversationSubscriptions: Map<string, Set<string>> = new Map(); // conversationId -> Set of userIds

  constructor(server: any) {
    this.wss = new WebSocket.Server({ server });
    this.initialize();
  }

  private initialize() {
    this.wss.on("connection", (ws: WebSocket, request) => {
      // Extract user ID from JWT token in the request
      const userId = this.extractUserIdFromRequest(request);

      if (userId) {
        // Add the connection to the user's connections
        if (!this.userConnections.has(userId)) {
          this.userConnections.set(userId, new Set());
        }
        this.userConnections.get(userId)!.add(ws);

        // Send a welcome message
        this.sendMessage(ws, {
          type: "welcome",
          data: { message: "Connected to chat service" },
        });

        // Handle incoming messages
        ws.on("message", (message: string) => {
          try {
            const data = JSON.parse(message);
            this.handleMessage(userId, data, ws);
          } catch (error) {
            this.sendMessage(ws, {
              type: "error",
              data: { message: "Invalid message format" },
            });
          }
        });

        // Handle connection close
        ws.on("close", () => {
          this.removeConnection(userId, ws);
        });

        // Handle errors
        ws.on("error", (error) => {
          console.error("WebSocket error for user", userId, error);
          this.removeConnection(userId, ws);
        });
      } else {
        // Close connection if user ID is not provided
        ws.close();
      }
    });
  }

  private extractUserIdFromRequest(request: any): string | null {
    // Extract the user ID from the JWT token
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        // In a real implementation, we would verify the JWT token and extract the user ID
        // For now, we'll simulate this with a simple extraction
        const token = authHeader.substring(7); // Remove 'Bearer ' prefix
        // Simulate JWT decoding - in reality, you'd use a library like jsonwebtoken
        // For demonstration, we'll just return a fixed user ID
        return "user-" + token.substring(0, 8); // Simulate user ID extraction
      } catch (error) {
        console.error("Error decoding JWT token:", error);
        return null;
      }
    }
    return null;
  }

  private handleMessage(userId: string, data: WebSocketMessage, ws: WebSocket) {
    switch (data.type) {
      case "subscribe":
        // Client wants to subscribe to a conversation
        if (data.conversationId) {
          this.subscribeToConversation(userId, data.conversationId);
          this.sendMessage(ws, {
            type: "subscribed",
            data: {
              conversationId: data.conversationId,
              message: "Subscribed to conversation",
            },
          });
        }
        break;
      case "unsubscribe":
        // Client wants to unsubscribe from a conversation
        if (data.conversationId) {
          this.unsubscribeFromConversation(userId, data.conversationId);
          this.sendMessage(ws, {
            type: "unsubscribed",
            data: {
              conversationId: data.conversationId,
              message: "Unsubscribed from conversation",
            },
          });
        }
        break;
      case "message":
        // Client wants to send a message
        // In a real implementation, this would validate and process the message
        // For now, we'll just acknowledge receipt
        this.sendMessage(ws, {
          type: "message_ack",
          data: { message: "Message received" },
        });
        break;
      default:
        this.sendMessage(ws, {
          type: "error",
          data: { message: "Unknown message type" },
        });
    }
  }

  private sendMessage(ws: WebSocket, message: WebSocketMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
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

  // Subscribe a user to a conversation
  public subscribeToConversation(userId: string, conversationId: string) {
    if (!this.conversationSubscriptions.has(conversationId)) {
      this.conversationSubscriptions.set(conversationId, new Set());
    }
    this.conversationSubscriptions.get(conversationId)!.add(userId);
  }

  // Unsubscribe a user from a conversation
  public unsubscribeFromConversation(userId: string, conversationId: string) {
    const subscribers = this.conversationSubscriptions.get(conversationId);
    if (subscribers) {
      subscribers.delete(userId);
      if (subscribers.size === 0) {
        this.conversationSubscriptions.delete(conversationId);
      }
    }
  }

  // Send a message to all subscribers of a conversation
  public broadcastMessageToConversation(
    conversationId: string,
    message: Message,
  ) {
    const subscribers = this.conversationSubscriptions.get(conversationId);
    if (subscribers) {
      const wsMessage: WebSocketMessage = {
        type: "new_message",
        data: message,
      };

      subscribers.forEach((userId) => {
        const userConnections = this.userConnections.get(userId);
        if (userConnections) {
          userConnections.forEach((ws) => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify(wsMessage));
            }
          });
        }
      });
    }
  }

  // Send a message to a specific user
  public sendMessageToUser(userId: string, message: WebSocketMessage) {
    const userConnections = this.userConnections.get(userId);
    if (userConnections) {
      userConnections.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(message));
        }
      });
    }
  }

  // Close all connections
  public close() {
    this.wss.close();
  }
}
