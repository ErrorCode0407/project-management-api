import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { QueryFailedError, type Repository } from 'typeorm';
import { UserEntity, type UserEntity as UserEntityType } from './entities/user.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import type { CreateUser } from './interfaces/create-user.interface.js';
import type { UserResponse } from './interfaces/user-response.interface.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private usersRepository: Repository<UserEntityType>
  ) { };

  async createUser(user: CreateUser): Promise<UserResponse> {
    try {
      const newUser = this.usersRepository.create(user);
      const savedUser = await this.usersRepository.save(newUser);
      return {
        message: 'You have successfully registered.',
        id: savedUser.id,
        username: savedUser.username,
        email: savedUser.email
      };

    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError?.code === '23505')
        throw new ConflictException('Email or username already exists.');

      console.error(error);
      throw new InternalServerErrorException('An unexpected error occurred.');
    };
  };


  async findByUsername(username: string): Promise<UserEntityType | null> {
    return await this.usersRepository.findOneBy({ username })
  }

  async findByEmail(email: string): Promise<UserEntityType | null> {
    return await this.usersRepository.findOneBy({ email })
  }

  async findByEmailWithPassword(email: string){
    return this.usersRepository
    .createQueryBuilder('user')
    .addSelect('user.password_hash')
    .where('user.email = :email' , {email})
    .getOne()
  }

  async findByUserId(userId: string){
    const user = await this.usersRepository.findOneBy({
      id: userId
    })
    if (!user) throw new NotFoundException('user by given id was not found.');
    return user;
  }
}
