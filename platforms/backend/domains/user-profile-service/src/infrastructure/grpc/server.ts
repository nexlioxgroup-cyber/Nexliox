import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import { ProfileService } from '../../application/services/ProfileService';

// Load protobuf
const PROTO_PATH = path.join(__dirname, '../../../api/proto/user_profile.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const protoDescriptor = grpc.loadPackageDefinition(packageDefinition);
const userprofile = (protoDescriptor as any).userprofile;

export class GrpcServer {
  private server: grpc.Server;
  private profileService: ProfileService;

  constructor(profileService: ProfileService) {
    this.server = new grpc.Server();
    this.profileService = profileService;
    this.setupServices();
  }

  private setupServices() {
    this.server.addService((userprofile as any).UserProfileService.service, {
      getUserProfile: this.getUserProfile.bind(this),
      getUserProfileWithPrivacy: this.getUserProfileWithPrivacy.bind(this),
      updateUserProfile: this.updateUserProfile.bind(this),
      resolveProfileByHandle: this.resolveProfileByHandle.bind(this),
      searchProfiles: this.searchProfiles.bind(this),
      submitKYC: this.submitKYC.bind(this),
      addPayoutAccount: this.addPayoutAccount.bind(this),
    });
  }

  async getUserProfile(call: any, callback: any) {
    try {
      const profile = await this.profileService.getProfileById(call.request.user_id);
      if (!profile) {
        callback({
          code: grpc.status.NOT_FOUND,
          details: 'Profile not found',
        });
        return;
      }
      
      const response = {
        profile: this.mapProfileToGrpc(profile),
      };
      
      callback(null, response);
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        details: 'Internal server error',
      });
    }
  }

  async getUserProfileWithPrivacy(call: any, callback: any) {
    try {
      const profile = await this.profileService.getProfileByIdWithPrivacy(
        call.request.user_id,
        call.request.viewer_id
      );
      
      if (!profile) {
        callback({
          code: grpc.status.NOT_FOUND,
          details: 'Profile not found or access denied',
        });
        return;
      }
      
      const response = {
        profile: this.mapProfileToGrpc(profile),
      };
      
      callback(null, response);
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        details: 'Internal server error',
      });
    }
  }

  async updateUserProfile(call: any, callback: any) {
    try {
      const updates: any = {};
      
      if (call.request.display_name !== undefined) {
        updates.displayName = call.request.display_name;
      }
      
      if (call.request.bio !== undefined) {
        updates.bio = call.request.bio;
      }
      
      if (call.request.avatar_ref !== undefined) {
        updates.avatarRef = call.request.avatar_ref;
      }
      
      if (call.request.privacy_flags !== undefined) {
        updates.privacyFlags = {
          searchVisibility: call.request.privacy_flags.search_visibility,
          profileVisibility: call.request.privacy_flags.profile_visibility,
          contactVisibility: call.request.privacy_flags.contact_visibility,
        };
      }
      
      const profile = await this.profileService.updateProfile(call.request.user_id, updates);
      
      const response = {
        profile: this.mapProfileToGrpc(profile),
      };
      
      callback(null, response);
    } catch (error: any) {
      if (error.message === 'Profile edit rate limit exceeded') {
        callback({
          code: grpc.status.RESOURCE_EXHAUSTED,
          details: error.message,
        });
      } else {
        callback({
          code: grpc.status.INTERNAL,
          details: 'Internal server error',
        });
      }
    }
  }

  async resolveProfileByHandle(call: any, callback: any) {
    try {
      const result = await this.profileService.getProfileByHandleWithVisibilityCheck(call.request.handle);
      
      if (result.searchVisibilityDisabled) {
        callback({
          code: grpc.status.PERMISSION_DENIED,
          details: 'Profile search visibility is disabled',
        });
        return;
      }
      
      if (!result.profile) {
        callback({
          code: grpc.status.NOT_FOUND,
          details: 'Profile not found',
        });
        return;
      }
      
      const response = {
        profile: this.mapProfileToGrpc(result.profile),
        search_visibility_disabled: result.searchVisibilityDisabled,
      };
      
      callback(null, response);
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        details: 'Internal server error',
      });
    }
  }

  async searchProfiles(call: any, callback: any) {
    try {
      if (!call.request.query || call.request.query.trim().length === 0) {
        callback({
          code: grpc.status.INVALID_ARGUMENT,
          details: 'Search query is required',
        });
        return;
      }
      
      const limit = call.request.limit || 50;
      const profiles = await this.profileService.searchProfiles(call.request.query, limit);
      
      const response = {
        profiles: profiles.map(profile => this.mapProfileToGrpc(profile)),
      };
      
      callback(null, response);
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        details: 'Internal server error',
      });
    }
  }

  async submitKYC(call: any, callback: any) {
    try {
      const kycRequest = await this.profileService.submitKYC(
        call.request.user_id,
        call.request.provider_id,
        call.request.kyc_level
      );
      
      const response = {
        kyc_request: this.mapKYCRequestToGrpc(kycRequest),
      };
      
      callback(null, response);
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        details: 'Internal server error',
      });
    }
  }

  async addPayoutAccount(call: any, callback: any) {
    try {
      const payoutAccount = await this.profileService.addPayoutAccount(
        call.request.user_id,
        call.request.encrypted_account_data_ref,
        call.request.account_type
      );
      
      const response = {
        payout_account: this.mapPayoutAccountToGrpc(payoutAccount),
      };
      
      callback(null, response);
    } catch (error) {
      callback({
        code: grpc.status.INTERNAL,
        details: 'Internal server error',
      });
    }
  }

  private mapProfileToGrpc(profile: any): any {
    return {
      user_id: profile.userId,
      handle: profile.handle,
      display_name: profile.displayName,
      bio: profile.bio,
      avatar_ref: profile.avatarRef,
      privacy_flags: profile.privacyFlags ? {
        search_visibility: profile.privacyFlags.searchVisibility,
        profile_visibility: profile.privacyFlags.profileVisibility,
        contact_visibility: profile.privacyFlags.contactVisibility,
      } : undefined,
      preferences: profile.preferences ? {
        language: profile.preferences.language,
        timezone: profile.preferences.timezone,
        notification_settings: profile.preferences.notificationSettings ? {
          email: profile.preferences.notificationSettings.email,
          push: profile.preferences.notificationSettings.push,
          sms: profile.preferences.notificationSettings.sms,
        } : undefined,
        theme: profile.preferences.theme,
      } : undefined,
      payout_accounts: profile.payoutAccounts ? profile.payoutAccounts.map(this.mapPayoutAccountToGrpc.bind(this)) : [],
      created_at: profile.createdAt,
      updated_at: profile.updatedAt,
    };
  }

  private mapKYCRequestToGrpc(kycRequest: any): any {
    return {
      id: kycRequest.id,
      user_id: kycRequest.userId,
      provider_id: kycRequest.providerId,
      status: kycRequest.status,
      kyc_level: kycRequest.kycLevel,
      created_at: kycRequest.createdAt,
      updated_at: kycRequest.updatedAt,
    };
  }

  private mapPayoutAccountToGrpc(payoutAccount: any): any {
    return {
      id: payoutAccount.id,
      user_id: payoutAccount.userId,
      encrypted_account_data_ref: payoutAccount.encryptedAccountDataRef,
      account_type: payoutAccount.accountType,
      created_at: payoutAccount.createdAt,
      updated_at: payoutAccount.updatedAt,
    };
  }

  start(port: number = 50051) {
    this.server.bindAsync(
      `0.0.0.0:${port}`,
      grpc.ServerCredentials.createInsecure(),
      (err, port) => {
        if (err) {
          console.error('Failed to bind gRPC server:', err);
          return;
        }
        
        this.server.start();
        console.log(`gRPC server running on port ${port}`);
      }
    );
  }

  stop() {
    this.server.forceShutdown();
  }
}