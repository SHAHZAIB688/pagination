import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CursorPaginationDto } from './dto/cursor-pagination.dto';
import { OffsetPaginationDto } from './dto/offset-pagination.dto';
import { UserFilterDto } from './dto/user-filter.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  getAllUsers() {
    return this.usersRepository.find({ order: { id: 'ASC' } });
  }

  getUserById(id: string) {
    return this.usersRepository.findOne({ where: { id: Number(id) } });
  }

  async getUsersWithOffset(query: OffsetPaginationDto) {
    const offset = query.offset ?? 0;
    const limit = query.limit ?? 10;

    const qb = this.usersRepository
      .createQueryBuilder('user')
      .orderBy('user.id', 'ASC');

    this.applyFilters(qb, query);

    const [data, total] = await qb.skip(offset).take(limit).getManyAndCount();

    return {
      data,
      meta: {
        total,
        offset,
        limit,
        hasMore: offset + data.length < total,
      },
    };
  }

  async getUsersWithCursor(query: CursorPaginationDto) {
    const limit = query.limit ?? 10;

    const qb = this.usersRepository
      .createQueryBuilder('user')
      .orderBy('user.id', 'ASC');

    this.applyFilters(qb, query);

    if (query.cursor !== undefined) {
      qb.andWhere('user.id > :cursor', { cursor: query.cursor });
    }

    const rows = await qb.take(limit + 1).getMany();
    const hasMore = rows.length > limit;
    const data = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor =
      data.length > 0 ? data[data.length - 1].id : query.cursor ?? null;

    return {
      data,
      meta: {
        limit,
        cursor: query.cursor ?? null,
        nextCursor: hasMore ? nextCursor : null,
        hasMore,
      },
    };
  }

  private applyFilters(
    qb: SelectQueryBuilder<User>,
    filters: UserFilterDto,
  ) {
    if (filters.search) {
      qb.andWhere(
        '(user.name ILIKE :search OR user.last_name ILIKE :search OR user.email ILIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters.role) {
      qb.andWhere('user.role = :role', { role: filters.role });
    }

    if (filters.country) {
      qb.andWhere('user.country = :country', { country: filters.country });
    }

    if (filters.status !== undefined) {
      qb.andWhere('user.status = :status', { status: filters.status });
    }
  }
}
