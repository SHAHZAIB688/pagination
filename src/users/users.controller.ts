import { Controller, Get, Param, Query } from '@nestjs/common';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import {
  CursorPaginationSchema,
  OffsetPaginationSchema,
  UserIdSchema,
} from './dto/users.dto';
import type {
  CursorPaginationDto,
  OffsetPaginationDto,
} from './dto/users.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  getAllUsers() {
    return this.usersService.getAllUsers();
  }

  @Get('offset')
  getUsersWithOffset(
    @Query(new ZodValidationPipe(OffsetPaginationSchema))
    query: OffsetPaginationDto,
  ) {
    return this.usersService.getUsersWithOffset(query);
  }

  @Get('cursor')
  getUsersWithCursor(
    @Query(new ZodValidationPipe(CursorPaginationSchema))
    query: CursorPaginationDto,
  ) {
    return this.usersService.getUsersWithCursor(query);
  }

  @Get(':id')
  getUserById(
    @Param('id', new ZodValidationPipe(UserIdSchema)) id: number,
  ) {
    return this.usersService.getUserById(id);
  }
}
