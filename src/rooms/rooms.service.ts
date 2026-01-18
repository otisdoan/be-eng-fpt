import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room, RoomStatus } from './entities/room.entity';
import { RoomMember, MemberRole } from './entities/room-member.entity';
import { RoomTopic } from './entities/room-topic.entity';
import { CreateRoomDto, UpdateRoomDto, CreateTopicDto } from './dto/room.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private roomsRepository: Repository<Room>,
    @InjectRepository(RoomMember)
    private roomMembersRepository: Repository<RoomMember>,
    @InjectRepository(RoomTopic)
    private roomTopicsRepository: Repository<RoomTopic>,
  ) {}

  // Create a new room
  async createRoom(createRoomDto: CreateRoomDto, user: User): Promise<Room> {
    // Generate Agora channel name
    const agoraChannelName = `room_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    const room = this.roomsRepository.create({
      ...createRoomDto,
      monitorId: user.id,
      agoraChannelName,
      status: RoomStatus.OPEN,
    });

    const savedRoom = await this.roomsRepository.save(room);

    // Add creator as monitor member
    await this.roomMembersRepository.save({
      roomId: savedRoom.id,
      userId: user.id,
      role: MemberRole.MONITOR,
      isMuted: false, // Monitor can speak
    });

    return this.findRoomById(savedRoom.id);
  }

  // Get all rooms
  async findAllRooms(): Promise<Room[]> {
    return this.roomsRepository.find({
      relations: ['monitor', 'members', 'members.user'],
      order: { createdAt: 'DESC' },
    });
  }

  // Get room by ID
  async findRoomById(id: string): Promise<Room> {
    const room = await this.roomsRepository.findOne({
      where: { id },
      relations: ['monitor', 'members', 'members.user', 'topics'],
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    return room;
  }

  // Update room
  async updateRoom(
    id: string,
    updateRoomDto: UpdateRoomDto,
    user: User,
  ): Promise<Room> {
    const room = await this.findRoomById(id);

    // Only monitor can update room
    if (room.monitorId !== user.id) {
      throw new ForbiddenException('Only monitor can update room');
    }

    await this.roomsRepository.update(id, updateRoomDto);
    return this.findRoomById(id);
  }

  // Delete room
  async deleteRoom(id: string, user: User): Promise<void> {
    const room = await this.findRoomById(id);

    // Only monitor can delete room
    if (room.monitorId !== user.id) {
      throw new ForbiddenException('Only monitor can delete room');
    }

    await this.roomsRepository.delete(id);
  }

  // Join room
  async joinRoom(roomId: string, user: User): Promise<RoomMember> {
    const room = await this.findRoomById(roomId);

    // Check if room is open
    if (room.status !== RoomStatus.OPEN) {
      throw new BadRequestException('Room is closed');
    }

    // Check if already a member
    const existingMember = await this.roomMembersRepository.findOne({
      where: { roomId, userId: user.id },
    });

    if (existingMember) {
      return existingMember;
    }

    // Check room capacity
    const memberCount = await this.roomMembersRepository.count({
      where: { roomId },
    });
    if (memberCount >= room.maxMembers) {
      throw new BadRequestException('Room is full');
    }

    // Add member (default: muted)
    const member = this.roomMembersRepository.create({
      roomId,
      userId: user.id,
      role: MemberRole.MEMBER,
      isMuted: true, // Members start muted
    });

    return this.roomMembersRepository.save(member);
  }

  // Leave room
  async leaveRoom(roomId: string, user: User): Promise<void> {
    const member = await this.roomMembersRepository.findOne({
      where: { roomId, userId: user.id },
    });

    if (!member) {
      throw new NotFoundException('You are not a member of this room');
    }

    // Monitor cannot leave their own room
    if (member.role === MemberRole.MONITOR) {
      throw new ForbiddenException(
        'Monitor must delete the room instead of leaving',
      );
    }

    await this.roomMembersRepository.delete(member.id);
  }

  // Get room members
  async getRoomMembers(roomId: string): Promise<RoomMember[]> {
    const room = await this.findRoomById(roomId);

    return this.roomMembersRepository.find({
      where: { roomId },
      relations: ['user'],
      order: { joinedAt: 'ASC' },
    });
  }

  // Mute user (monitor only)
  async muteUser(
    roomId: string,
    userId: string,
    monitorUser: User,
  ): Promise<RoomMember> {
    const room = await this.findRoomById(roomId);

    // Check if requester is monitor
    if (room.monitorId !== monitorUser.id) {
      throw new ForbiddenException('Only monitor can mute users');
    }

    const member = await this.roomMembersRepository.findOne({
      where: { roomId, userId },
    });

    if (!member) {
      throw new NotFoundException('Member not found in this room');
    }

    member.isMuted = true;
    return this.roomMembersRepository.save(member);
  }

  // Unmute user (monitor only)
  async unmuteUser(
    roomId: string,
    userId: string,
    monitorUser: User,
  ): Promise<RoomMember> {
    const room = await this.findRoomById(roomId);

    // Check if requester is monitor
    if (room.monitorId !== monitorUser.id) {
      throw new ForbiddenException('Only monitor can unmute users');
    }

    const member = await this.roomMembersRepository.findOne({
      where: { roomId, userId },
    });

    if (!member) {
      throw new NotFoundException('Member not found in this room');
    }

    member.isMuted = false;
    return this.roomMembersRepository.save(member);
  }

  // Create topic
  async createTopic(
    createTopicDto: CreateTopicDto,
    user: User,
  ): Promise<RoomTopic> {
    const room = await this.findRoomById(createTopicDto.roomId);

    // Only monitor can create topics
    if (room.monitorId !== user.id) {
      throw new ForbiddenException('Only monitor can create topics');
    }

    const topic = this.roomTopicsRepository.create({
      roomId: createTopicDto.roomId,
      topic: createTopicDto.topic,
      createdBy: user.id,
    });

    return this.roomTopicsRepository.save(topic);
  }

  // Get room topics
  async getRoomTopics(roomId: string): Promise<RoomTopic[]> {
    await this.findRoomById(roomId); // Verify room exists

    return this.roomTopicsRepository.find({
      where: { roomId },
      relations: ['creator'],
      order: { createdAt: 'DESC' },
    });
  }
}
