import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsEnum, IsInt, Min } from 'class-validator';

export class SyncTrackingDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  clientId: number;

  @ApiProperty({ enum: ['garmin', 'strava', 'apple_health'] })
  @IsEnum(['garmin', 'strava', 'apple_health'])
  source: string;

  @ApiProperty({ example: 12.5, description: 'Distance en km' })
  @IsNumber()
  distance: number;

  @ApiProperty({ example: 75, description: 'BPM' })
  @IsNumber()
  heartRate: number;

  @ApiProperty({ example: 450 })
  @IsNumber()
  calories: number;
}
