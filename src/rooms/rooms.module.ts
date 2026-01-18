import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoomsService } from './rooms.service';
import { RoomsController } from './rooms.controller';
import { Room } from './entities/room.entity';
import { RoomMember } from './entities/room-member.entity';
import { RoomTopic } from './entities/room-topic.entity';
import { AgoraModule } from '../agora/agora.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Room, RoomMember, RoomTopic]),
    AgoraModule,
  ],
  controllers: [RoomsController],
  providers: [RoomsService],
  exports: [RoomsService],
})
export class RoomsModule {}
