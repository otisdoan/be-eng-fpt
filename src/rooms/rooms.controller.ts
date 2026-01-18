import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { CreateRoomDto, UpdateRoomDto, CreateTopicDto } from './dto/room.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../users/entities/user.entity';
import { AgoraService } from '../agora/agora.service';

@Controller('rooms')
@UseGuards(JwtAuthGuard)
export class RoomsController {
  constructor(
    private readonly roomsService: RoomsService,
    private readonly agoraService: AgoraService,
  ) {}

  @Post()
  async createRoom(
    @Body() createRoomDto: CreateRoomDto,
    @GetUser() user: User,
  ) {
    return this.roomsService.createRoom(createRoomDto, user);
  }

  @Get()
  async getAllRooms() {
    return this.roomsService.findAllRooms();
  }

  @Get(':id')
  async getRoomById(@Param('id') id: string) {
    return this.roomsService.findRoomById(id);
  }

  @Put(':id')
  async updateRoom(
    @Param('id') id: string,
    @Body() updateRoomDto: UpdateRoomDto,
    @GetUser() user: User,
  ) {
    return this.roomsService.updateRoom(id, updateRoomDto, user);
  }

  @Delete(':id')
  async deleteRoom(@Param('id') id: string, @GetUser() user: User) {
    await this.roomsService.deleteRoom(id, user);
    return { message: 'Room deleted successfully' };
  }

  @Post(':id/join')
  async joinRoom(@Param('id') id: string, @GetUser() user: User) {
    return this.roomsService.joinRoom(id, user);
  }

  @Post(':id/leave')
  async leaveRoom(@Param('id') id: string, @GetUser() user: User) {
    await this.roomsService.leaveRoom(id, user);
    return { message: 'Left room successfully' };
  }

  @Get(':id/members')
  async getRoomMembers(@Param('id') id: string) {
    return this.roomsService.getRoomMembers(id);
  }

  @Put(':roomId/members/:userId/mute')
  async muteUser(
    @Param('roomId') roomId: string,
    @Param('userId') userId: string,
    @GetUser() user: User,
  ) {
    return this.roomsService.muteUser(roomId, userId, user);
  }

  @Put(':roomId/members/:userId/unmute')
  async unmuteUser(
    @Param('roomId') roomId: string,
    @Param('userId') userId: string,
    @GetUser() user: User,
  ) {
    return this.roomsService.unmuteUser(roomId, userId, user);
  }

  @Post(':id/topics')
  async createTopic(
    @Param('id') id: string,
    @Body() createTopicDto: CreateTopicDto,
    @GetUser() user: User,
  ) {
    createTopicDto.roomId = id;
    return this.roomsService.createTopic(createTopicDto, user);
  }

  @Get(':id/topics')
  async getRoomTopics(@Param('id') id: string) {
    return this.roomsService.getRoomTopics(id);
  }

  @Get(':id/agora-token')
  async getAgoraToken(@Param('id') id: string, @GetUser() user: User) {
    // Get room details to retrieve channel name
    const room = await this.roomsService.findRoomById(id);

    // Check if user is a member of the room
    const member = room.members.find((m) => m.userId === user.id);
    if (!member) {
      throw new Error('User is not a member of this room');
    }

    // Generate token based on user role
    const token =
      member.role === 'monitor'
        ? this.agoraService.generateMonitorToken(room.agoraChannelName)
        : this.agoraService.generateMemberToken(room.agoraChannelName);

    return {
      token,
      appId: this.agoraService.getAppId(),
      channelName: room.agoraChannelName,
      uid: 0, // Agora will auto-assign
      role: member.role,
      isMuted: member.isMuted,
    };
  }
}
