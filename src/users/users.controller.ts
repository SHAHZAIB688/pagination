import { Controller, Get, Param, Query } from '@nestjs/common';
import { CursorPaginationDto } from './dto/cursor-pagination.dto';
import { OffsetPaginationDto } from './dto/offset-pagination.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  getAllUsers() {
    return this.usersService.getAllUsers();
  }

  @Get('offset')
  getUsersWithOffset(@Query() query: OffsetPaginationDto) {
    return this.usersService.getUsersWithOffset(query);
  }

  @Get('cursor')
  getUsersWithCursor(@Query() query: CursorPaginationDto) {
    return this.usersService.getUsersWithCursor(query);
  }

  @Get(':id')
  getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }
}
