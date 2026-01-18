import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/voice',
})
export class VoiceGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private roomUsers: Map<string, Set<string>> = new Map(); // roomId -> Set of socketIds

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);

    // Remove user from all rooms
    this.roomUsers.forEach((users, roomId) => {
      if (users.has(client.id)) {
        users.delete(client.id);

        // Notify other users in the room
        this.server.to(roomId).emit('user-left', {
          userId: client.id,
          roomId,
        });

        // Clean up empty rooms
        if (users.size === 0) {
          this.roomUsers.delete(roomId);
        }
      }
    });
  }

  @SubscribeMessage('join-voice-room')
  handleJoinRoom(
    @MessageBody() data: { roomId: string; userId: string; userName: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId, userId, userName } = data;

    // Add user to room
    if (!this.roomUsers.has(roomId)) {
      this.roomUsers.set(roomId, new Set());
    }
    this.roomUsers.get(roomId)!.add(client.id);

    // Join socket.io room
    client.join(roomId);

    // Store user data in socket
    client.data.userId = userId;
    client.data.userName = userName;
    client.data.roomId = roomId;

    // Notify other users
    client.to(roomId).emit('user-joined', {
      userId,
      userName,
      socketId: client.id,
    });

    // Send current room users to the new user
    const roomMembers = Array.from(this.roomUsers.get(roomId) || [])
      .filter((id) => id !== client.id)
      .map((socketId) => {
        const socket = this.server.sockets.sockets.get(socketId);
        return {
          socketId,
          userId: socket?.data.userId,
          userName: socket?.data.userName,
        };
      });

    return {
      success: true,
      roomMembers,
    };
  }

  @SubscribeMessage('leave-voice-room')
  handleLeaveRoom(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId } = data;

    // Remove from room
    const users = this.roomUsers.get(roomId);
    if (users) {
      users.delete(client.id);
      if (users.size === 0) {
        this.roomUsers.delete(roomId);
      }
    }

    // Leave socket.io room
    client.leave(roomId);

    // Notify others
    client.to(roomId).emit('user-left', {
      userId: client.data.userId,
      userName: client.data.userName,
      socketId: client.id,
    });

    return { success: true };
  }

  @SubscribeMessage('toggle-mute')
  handleToggleMute(
    @MessageBody() data: { roomId: string; isMuted: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId, isMuted } = data;

    // Broadcast mute status to other users in the room
    client.to(roomId).emit('user-mute-changed', {
      userId: client.data.userId,
      userName: client.data.userName,
      socketId: client.id,
      isMuted,
    });

    return { success: true };
  }

  @SubscribeMessage('monitor-mute-user')
  handleMonitorMuteUser(
    @MessageBody()
    data: { roomId: string; targetSocketId: string; isMuted: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId, targetSocketId, isMuted } = data;

    // Send mute command to specific user
    this.server.to(targetSocketId).emit('force-mute', {
      isMuted,
      byMonitor: true,
    });

    // Notify all users in room about the mute status change
    this.server.to(roomId).emit('user-mute-changed', {
      socketId: targetSocketId,
      isMuted,
      byMonitor: true,
    });

    return { success: true };
  }

  @SubscribeMessage('speaking-status')
  handleSpeakingStatus(
    @MessageBody() data: { roomId: string; isSpeaking: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId, isSpeaking } = data;

    // Broadcast speaking status to other users
    client.to(roomId).emit('user-speaking', {
      userId: client.data.userId,
      userName: client.data.userName,
      socketId: client.id,
      isSpeaking,
    });
  }
}
