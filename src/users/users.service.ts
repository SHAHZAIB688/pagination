import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import {
  CursorPaginationDto,
  OffsetPaginationDto,
  SORTABLE_FIELDS,
  UserFilterDto,
  UserSortDto,
} from './dto/users.dto';
import { User } from './entities/user.entity';

const SORTABLE_COLUMNS: Record<(typeof SORTABLE_FIELDS)[number], string> = {
  id: 'user.id',
  name: 'user.name',
  last_name: 'user.last_name',
  email: 'user.email',
  role: 'user.role',
  country: 'user.country',
  status: 'user.status',
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  getAllUsers() {
    return this.usersRepository.find({ order: { id: 'ASC' } });
  }

  getUserById(id: number) {
    return this.usersRepository.findOne({ where: { id } });
  }

  async getUsersWithOffset(query: OffsetPaginationDto) {
    const { offset, limit } = query;

    const qb = this.usersRepository.createQueryBuilder('user');

    this.applyFilters(qb, query);
    this.applySorting(qb, query);

    const [data, total] = await qb.skip(offset).take(limit).getManyAndCount();

    return {
      data,
      meta: {
        total,
        offset,
        limit,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
        hasMore: offset + data.length < total,
      },
    };
  }

  async getUsersWithCursor(query: CursorPaginationDto) {
    if (query.sortBy !== 'id') {
      throw new BadRequestException({
        message:
          'Cursor pagination supports sortBy=id only. Use /users/offset for other sort fields.',
      });
    }

    const { limit, cursor } = query;

    const qb = this.usersRepository.createQueryBuilder('user');

    this.applyFilters(qb, query);
    this.applySorting(qb, query);

    if (cursor !== undefined) {
      const operator = query.sortOrder === 'desc' ? '<' : '>';
      qb.andWhere(`user.id ${operator} :cursor`, { cursor });
    }

    const rows = await qb.take(limit + 1).getMany();
    const hasMore = rows.length > limit;
    const data = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor =
      data.length > 0 ? data[data.length - 1].id : cursor ?? null;

    return {
      data,
      meta: {
        limit,
        cursor: cursor ?? null,
        nextCursor: hasMore ? nextCursor : null,
        sortBy: query.sortBy,
        sortOrder: query.sortOrder,
        hasMore,
      },
    };
  }

  private applyFilters(qb: SelectQueryBuilder<User>, filters: UserFilterDto) {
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

  private applySorting(qb: SelectQueryBuilder<User>, sort: UserSortDto) {
    const sortBy = sort.sortBy ?? 'id';
    const sortOrder = sort.sortOrder === 'desc' ? 'DESC' : 'ASC';

    qb.orderBy(SORTABLE_COLUMNS[sortBy], sortOrder);

    if (sortBy !== 'id') {
      qb.addOrderBy('user.id', 'ASC');
    }
  }
}
