import {
  IsNotEmpty,
  IsString,
  IsNumber,
  Min,
  Max,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { RoomStatus } from '../entities/room.entity';

export class CreateRoomDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @Min(2)
  @Max(50)
  @IsOptional()
  maxMembers?: number = 10;
}

export class UpdateRoomDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsNumber()
  @Min(2)
  @Max(50)
  @IsOptional()
  maxMembers?: number;

  @IsEnum(RoomStatus)
  @IsOptional()
  status?: RoomStatus;
}

export class JoinRoomDto {
  @IsString()
  @IsNotEmpty()
  roomId: string;
}

export class MuteUserDto {
  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  roomId: string;
}

export class CreateTopicDto {
  @IsString()
  @IsNotEmpty()
  topic: string;

  @IsString()
  @IsNotEmpty()
  roomId: string;
}
