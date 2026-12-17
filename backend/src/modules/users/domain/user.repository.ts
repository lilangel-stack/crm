import type {
  CreateUserPersistenceInput,
  ListUsersFilter,
  UpdateUserPersistenceInput,
  UserEntity,
} from './user.entity';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface UserRepository {
  findPaginated(filter: ListUsersFilter): Promise<{ items: UserEntity[]; total: number }>;
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  findRolesByCodes(codes: string[]): Promise<Array<{ id: string; code: string }>>;
  create(input: CreateUserPersistenceInput): Promise<UserEntity>;
  update(id: string, input: UpdateUserPersistenceInput): Promise<UserEntity>;
  softDelete(id: string): Promise<void>;
}
