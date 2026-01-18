import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { RoomMember } from './room-member.entity';
import { RoomTopic } from './room-topic.entity';

export enum RoomStatus {
  OPEN = 'open',
  CLOSED = 'closed',
}

@Entity('rooms')
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: RoomStatus,
    default: RoomStatus.OPEN,
  })
  status: RoomStatus;

  @Column({ name: 'max_members', default: 10 })
  maxMembers: number;

  @Column({ name: 'monitor_id' })
  monitorId: string;

  @Column({ name: 'agora_channel_name', nullable: true })
  agoraChannelName: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.monitoredRooms)
  @JoinColumn({ name: 'monitor_id' })
  monitor: User;

  @OneToMany(() => RoomMember, (roomMember) => roomMember.room, {
    cascade: true,
  })
  members: RoomMember[];

  @OneToMany(() => RoomTopic, (roomTopic) => roomTopic.room, {
    cascade: true,
  })
  topics: RoomTopic[];
}
