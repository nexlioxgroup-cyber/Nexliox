import { v4 as uuidv4 } from "uuid";
import { ConversationRepository } from "../../domain/repositories/ConversationRepository";

export interface WebRTCOffer {
  id: string;
  conversationId: string;
  sdp: string;
  createdAt: Date;
}

export interface WebRTCAnswer {
  id: string;
  offerId: string;
  sdp: string;
  createdAt: Date;
}

export interface ICECandidate {
  sessionId: string;
  candidate: string;
  createdAt: Date;
}

export interface WebRTCService {
  createOffer(
    conversationId: string,
    sdp: string,
  ): Promise<{ offerId: string; sdp: string }>;
  createAnswer(offerId: string, sdp: string): Promise<{ answerId: string }>;
  exchangeCandidates(sessionId: string, candidate: string): Promise<void>;
}

export class WebRTCServiceImpl implements WebRTCService {
  private offers: Map<string, WebRTCOffer> = new Map();
  private answers: Map<string, WebRTCAnswer> = new Map();
  private candidates: Map<string, ICECandidate[]> = new Map();

  constructor(private conversationRepository: ConversationRepository) {}

  async createOffer(
    conversationId: string,
    sdp: string,
  ): Promise<{ offerId: string; sdp: string }> {
    // Validate that the conversation exists
    const conversation =
      await this.conversationRepository.findById(conversationId);
    if (!conversation) {
      throw new Error("Conversation not found");
    }

    // Create a new offer
    const offerId = uuidv4();
    const offer: WebRTCOffer = {
      id: offerId,
      conversationId,
      sdp,
      createdAt: new Date(),
    };

    // Store the offer
    this.offers.set(offerId, offer);

    // Return the offer details
    return {
      offerId,
      sdp,
    };
  }

  async createAnswer(
    offerId: string,
    sdp: string,
  ): Promise<{ answerId: string }> {
    // Validate that the offer exists
    const offer = this.offers.get(offerId);
    if (!offer) {
      throw new Error("Offer not found");
    }

    // Create a new answer
    const answerId = uuidv4();
    const answer: WebRTCAnswer = {
      id: answerId,
      offerId,
      sdp,
      createdAt: new Date(),
    };

    // Store the answer
    this.answers.set(answerId, answer);

    // Return the answer details
    return {
      answerId,
    };
  }

  async exchangeCandidates(
    sessionId: string,
    candidate: string,
  ): Promise<void> {
    // Validate that either an offer or answer exists with this session ID
    const isOffer = this.offers.has(sessionId);
    const isAnswer = this.answers.has(sessionId);

    if (!isOffer && !isAnswer) {
      throw new Error("Session not found");
    }

    // Create a new candidate
    const iceCandidate: ICECandidate = {
      sessionId,
      candidate,
      createdAt: new Date(),
    };

    // Store the candidate
    if (!this.candidates.has(sessionId)) {
      this.candidates.set(sessionId, []);
    }

    this.candidates.get(sessionId)!.push(iceCandidate);
  }
}
