import { Message } from "../../domain/models/Message";
import { AttachmentScanStatus } from "../../domain/models/Attachment";
import { loadConfig } from "../../../config/app-config";

export interface AiGatewayProvider {
  generateSmartReplies(message: Message): Promise<string[]>;
  voiceToText(voiceMessageRef: string): Promise<string>;
  detectSpam(message: Message): Promise<boolean>;
  scanAttachment(attachmentRef: string): Promise<AttachmentScanStatus>;
}

export class HttpAiGatewayProvider implements AiGatewayProvider {
  private endpoint: string;
  private apiKey: string;

  constructor(endpoint: string, apiKey: string) {
    this.endpoint = endpoint;
    this.apiKey = apiKey;
  }

  async generateSmartReplies(message: Message): Promise<string[]> {
    try {
      const response = await fetch(`${this.endpoint}/smart-replies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error(
          `AI Gateway error: ${response.status} ${response.statusText}`,
        );
      }

      const data = (await response.json()) as { replies?: string[] };
      return data.replies || ["Thanks!", "Received."];
    } catch (error) {
      console.error("AI Gateway smart replies error:", error);
      return ["Thanks!", "Received."];
    }
  }

  async voiceToText(voiceMessageRef: string): Promise<string> {
    try {
      const response = await fetch(`${this.endpoint}/voice-to-text`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({ voiceMessageRef }),
      });

      if (!response.ok) {
        throw new Error(
          `AI Gateway error: ${response.status} ${response.statusText}`,
        );
      }

      const data = (await response.json()) as { transcription?: string };
      return data.transcription || "Transcribed text";
    } catch (error) {
      console.error("AI Gateway voice-to-text error:", error);
      return "Transcribed text";
    }
  }

  async detectSpam(message: Message): Promise<boolean> {
    try {
      const response = await fetch(`${this.endpoint}/spam-detection`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error(
          `AI Gateway error: ${response.status} ${response.statusText}`,
        );
      }

      const data = (await response.json()) as { isSpam?: boolean };
      return data.isSpam || false;
    } catch (error) {
      console.error("AI Gateway spam detection error:", error);
      return false;
    }
  }

  async scanAttachment(attachmentRef: string): Promise<AttachmentScanStatus> {
    try {
      const response = await fetch(`${this.endpoint}/scan-attachment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({ attachmentRef }),
      });

      if (!response.ok) {
        throw new Error(
          `AI Gateway error: ${response.status} ${response.statusText}`,
        );
      }

      const data = (await response.json()) as {
        scanStatus?: AttachmentScanStatus;
      };
      return data.scanStatus || AttachmentScanStatus.CLEAN;
    } catch (error) {
      console.error("AI Gateway scan error:", error);
      return AttachmentScanStatus.PENDING_REVIEW;
    }
  }
}

export class MockAiGatewayProvider implements AiGatewayProvider {
  async generateSmartReplies(message: Message): Promise<string[]> {
    return ["Thanks!", "Got it!", "Talk later."];
  }

  async voiceToText(voiceMessageRef: string): Promise<string> {
    return "This is a simulated transcription.";
  }

  async detectSpam(message: Message): Promise<boolean> {
    return false;
  }

  async scanAttachment(attachmentRef: string): Promise<AttachmentScanStatus> {
    return AttachmentScanStatus.CLEAN;
  }
}

export interface AiIntegrationService {
  generateSmartReplies(message: Message): Promise<string[]>;
  voiceToText(voiceMessageRef: string): Promise<string>;
  detectSpam(message: Message): Promise<boolean>;
  scanAttachment(attachmentRef: string): Promise<AttachmentScanStatus>;
}

export class AiIntegrationServiceImpl implements AiIntegrationService {
  private provider: AiGatewayProvider;

  constructor() {
    const config = loadConfig();

    // Use HttpAiGatewayProvider if AI_GATEWAY_URL is configured, otherwise use Mock
    if (config.aiGatewayUrl && config.aiGatewayApiKey) {
      this.provider = new HttpAiGatewayProvider(
        config.aiGatewayUrl,
        config.aiGatewayApiKey,
      );
    } else {
      this.provider = new MockAiGatewayProvider();
    }
  }

  async generateSmartReplies(message: Message): Promise<string[]> {
    return this.provider.generateSmartReplies(message);
  }

  async voiceToText(voiceMessageRef: string): Promise<string> {
    return this.provider.voiceToText(voiceMessageRef);
  }

  async detectSpam(message: Message): Promise<boolean> {
    return this.provider.detectSpam(message);
  }

  async scanAttachment(attachmentRef: string): Promise<AttachmentScanStatus> {
    return this.provider.scanAttachment(attachmentRef);
  }
}
