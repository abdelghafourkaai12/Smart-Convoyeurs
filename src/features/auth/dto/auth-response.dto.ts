import { Role } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ example: 'Ahmed Bennani' })
  name: string;

  @ApiProperty({ enum: Role, example: Role.TECHNICIEN })
  role: Role;
}

export class AuthResponseDto {
  @ApiProperty({ type: UserResponseDto })
  user: UserResponseDto;

  @ApiProperty({ description: 'JWT access token (courte durée)' })
  accessToken: string;

  @ApiProperty({ description: 'Refresh token (longue durée)' })
  refreshToken: string;
}
