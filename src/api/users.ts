import type { User } from './auth';
import { request } from './client';

export interface UserList {
  /** Can be more than the users returned, which are only the newest. */
  total: number;
  users: (User & { createdAt: number })[];
}

export const fetchUsers = () => request<UserList>('/users');
