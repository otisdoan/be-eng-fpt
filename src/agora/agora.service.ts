import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RtcTokenBuilder, RtcRole } from 'agora-token';

@Injectable()
export class AgoraService {
  private readonly appId: string;
  private readonly appCertificate: string;

  constructor(private configService: ConfigService) {
    this.appId = this.configService.get<string>('AGORA_APP_ID') || '';
    this.appCertificate =
      this.configService.get<string>('AGORA_APP_CERTIFICATE') || '';
  }

  /**
   * Generate Agora RTC token for a user to join a voice channel
   * @param channelName - The name of the voice channel (room's agora_channel_name)
   * @param uid - User ID (can be 0 for auto-assignment)
   * @param role - RtcRole.PUBLISHER for users who can speak, RtcRole.SUBSCRIBER for listen-only
   * @param expirationTimeInSeconds - Token validity duration (default: 3600 = 1 hour)
   */
  generateRtcToken(
    channelName: string,
    uid: number = 0,
    role: number = RtcRole.PUBLISHER,
    expirationTimeInSeconds: number = 3600,
  ): string {
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    const token = RtcTokenBuilder.buildTokenWithUid(
      this.appId,
      this.appCertificate,
      channelName,
      uid,
      role,
      privilegeExpiredTs,
      privilegeExpiredTs,
    );

    return token;
  }

  /**
   * Generate token for a monitor (can publish audio)
   */
  generateMonitorToken(channelName: string, uid: number = 0): string {
    return this.generateRtcToken(channelName, uid, RtcRole.PUBLISHER);
  }

  /**
   * Generate token for a member (initially muted, but can be unmuted by monitor)
   */
  generateMemberToken(channelName: string, uid: number = 0): string {
    return this.generateRtcToken(channelName, uid, RtcRole.PUBLISHER);
  }

  /**
   * Get Agora App ID (needed for client-side SDK initialization)
   */
  getAppId(): string {
    return this.appId;
  }
}
