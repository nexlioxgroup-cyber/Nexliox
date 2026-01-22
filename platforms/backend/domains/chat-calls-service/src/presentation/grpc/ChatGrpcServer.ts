import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import path from "path";
import { ChatService } from "../../application/services/ChatService";
import { CallService } from "../../application/services/CallService";
import { PresenceService } from "../../application/services/PresenceService";

// Load protobuf
const PROTO_PATH = path.join(__dirname, "../../../proto/chat.proto");
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const chatProto = grpc.loadPackageDefinition(packageDefinition) as any;

export class ChatGrpcServer {
  private server: grpc.Server;
  private chatService: ChatService;
  private callService: CallService;
  private presenceService: PresenceService;

  constructor(
    chatService: ChatService,
    callService: CallService,
    presenceService: PresenceService,
  ) {
    this.server = new grpc.Server();
    this.chatService = chatService;
    this.callService = callService;
    this.presenceService = presenceService;
    this.initializeServices();
  }

  private initializeServices() {
    // Conversation service implementation
    this.server.addService(chatProto.chat.ConversationService.service, {
      createConversation: this.createConversation.bind(this),
      getConversation: this.getConversation.bind(this),
      updateConversation: this.updateConversation.bind(this),
      deleteConversation: this.deleteConversation.bind(this),
      addMember: this.addMember.bind(this),
      removeMember: this.removeMember.bind(this),
      getMembers: this.getMembers.bind(this),
    });

    // Message service implementation
    this.server.addService(chatProto.chat.MessageService.service, {
      sendMessage: this.sendMessage.bind(this),
      getMessages: this.getMessages.bind(this),
      deleteMessage: this.deleteMessage.bind(this),
      updateMessageStatus: this.updateMessageStatus.bind(this),
      getMessageStatus: this.getMessageStatus.bind(this),
      sendEphemeralMessage: this.sendEphemeralMessage.bind(this),
    });

    // Call service implementation
    this.server.addService(chatProto.chat.CallService.service, {
      startCall: this.startCall.bind(this),
      endCall: this.endCall.bind(this),
      addRecording: this.addRecording.bind(this),
    });

    // Presence service implementation
    this.server.addService(chatProto.chat.PresenceService.service, {
      updatePresence: this.updatePresence.bind(this),
      getPresence: this.getPresence.bind(this),
    });
  }

  async start(port: number = 50051): Promise<void> {
    return new Promise((resolve, reject) => {
      this.server.bindAsync(
        `0.0.0.0:${port}`,
        grpc.ServerCredentials.createInsecure(),
        (err, port) => {
          if (err) {
            reject(err);
          } else {
            this.server.start();
            console.log(`gRPC server running on port ${port}`);
            resolve();
          }
        },
      );
    });
  }

  async stop(): Promise<void> {
    return new Promise((resolve) => {
      this.server.tryShutdown(() => {
        resolve();
      });
    });
  }

  // Conversation service methods
  private async createConversation(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { creator_id, type, title, meta } = call.request;
      const conversation = await this.chatService.createConversation(
        creator_id,
        type,
        title,
        meta,
      );
      callback(null, { conversation });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async getConversation(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { id } = call.request;
      const conversation = await this.chatService.getConversationById(id);
      if (conversation) {
        callback(null, { conversation });
      } else {
        callback({
          code: grpc.status.NOT_FOUND,
          message: "Conversation not found",
        });
      }
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async updateConversation(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { id, title, meta } = call.request;
      const conversation = await this.chatService.updateConversation(id, {
        title,
        meta,
      });
      callback(null, { conversation });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async deleteConversation(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { id } = call.request;
      await this.chatService.deleteConversation(id);
      callback(null, {});
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async addMember(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { conversation_id, user_id, role } = call.request;
      const member = await this.chatService.addMemberToConversation(
        conversation_id,
        user_id,
        role,
      );
      callback(null, { member });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async removeMember(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { conversation_id, user_id } = call.request;
      await this.chatService.removeMemberFromConversation(
        conversation_id,
        user_id,
      );
      callback(null, {});
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async getMembers(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { conversation_id } = call.request;
      const members =
        await this.chatService.getConversationMembers(conversation_id);
      callback(null, { members });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  // Message service methods
  private async sendMessage(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const {
        conversation_id,
        sender_id,
        content_type,
        content_ref,
        metadata,
      } = call.request;
      const message = await this.chatService.sendMessage(
        conversation_id,
        sender_id,
        content_type,
        content_ref,
        metadata,
      );
      callback(null, { message });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async getMessages(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { conversation_id, limit, offset } = call.request;
      const messages = await this.chatService.getMessages(
        conversation_id,
        limit,
        offset,
      );
      callback(null, { messages });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async deleteMessage(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { message_id } = call.request;
      await this.chatService.deleteMessage(message_id);
      callback(null, {});
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async updateMessageStatus(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { message_id, user_id, status } = call.request;
      const messageStatus = await this.chatService.updateMessageStatus(
        message_id,
        user_id,
        status,
      );
      callback(null, { message_status: messageStatus });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async getMessageStatus(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { message_id, user_id } = call.request;
      const messageStatus = await this.chatService.getMessageStatus(
        message_id,
        user_id,
      );
      if (messageStatus) {
        callback(null, { message_status: messageStatus });
      } else {
        callback({
          code: grpc.status.NOT_FOUND,
          message: "Message status not found",
        });
      }
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async sendEphemeralMessage(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const {
        conversation_id,
        sender_id,
        content_type,
        ttl_seconds,
        content_ref,
        metadata,
      } = call.request;
      const message = await this.chatService.sendEphemeralMessage(
        conversation_id,
        sender_id,
        content_type,
        ttl_seconds,
        content_ref,
        metadata,
      );
      callback(null, { message });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  // Call service methods
  private async startCall(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { conversation_id, initiator_id, participants } = call.request;
      const callSession = await this.callService.startCall(
        conversation_id,
        initiator_id,
        participants,
      );
      callback(null, { call_session: callSession });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async endCall(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { id } = call.request;
      const callSession = await this.callService.endCall(id);
      callback(null, { call_session: callSession });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async addRecording(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { id, recording_ref } = call.request;
      const callSession = await this.callService.addRecordingToCall(
        id,
        recording_ref,
      );
      callback(null, { call_session: callSession });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  // Presence service methods
  private async updatePresence(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { user_id, status, metadata } = call.request;
      const presence = await this.presenceService.updateUserPresence(
        user_id,
        status,
        metadata,
      );
      callback(null, { presence });
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }

  private async getPresence(
    call: grpc.ServerUnaryCall<any, any>,
    callback: grpc.sendUnaryData<any>,
  ) {
    try {
      const { user_id } = call.request;
      const presence = await this.presenceService.getUserPresence(user_id);
      if (presence) {
        callback(null, { presence });
      } else {
        callback({
          code: grpc.status.NOT_FOUND,
          message: "Presence not found",
        });
      }
    } catch (error: any) {
      callback({
        code: grpc.status.INTERNAL,
        message: error.message,
      });
    }
  }
}
