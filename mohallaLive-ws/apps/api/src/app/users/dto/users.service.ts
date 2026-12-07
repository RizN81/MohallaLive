import { Role } from '@mohalla-live-ws/shared-types';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DecodedIdToken } from 'firebase-admin/auth';
import { Model } from 'mongoose';
import { User } from '../schemas/user.schema';


@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly model: Model<User>) {}

  async findOrCreateByFirebase(t: DecodedIdToken) {
    const filter = { firebase_uid: t.uid };
    const insert = {
      firebase_uid: t.uid,
      name: t.name,
      phone_or_email: t.email ?? t.phone_number,
      role: Role.Citizen,
    };
    try {
      return await this.model.findOneAndUpdate(filter, { $setOnInsert: insert }, { upsert: true, new: true });
    } catch (e: any) {
      if (e?.code === 11000) return this.model.findOne(filter);   // two first requests raced
      throw e;
    }
  }

  async findById(id: string) {
    const u = await this.model.findById(id);
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  updateProfile(id: string, patch: { name?: string; ward_id?: string }) {
    return this.model.findByIdAndUpdate(id, { $set: patch }, { new: true });
  }

  async setRole(id: string, role: Role) {
    const u = await this.model.findByIdAndUpdate(id, { $set: { role } }, { new: true });
    if (!u) throw new NotFoundException('User not found');
    return u;
  }
}