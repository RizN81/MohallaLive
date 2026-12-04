import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Ward } from './schemas/ward.schema';

@Injectable()
export class WardsService {
  constructor(@InjectModel(Ward.name) private readonly model: Model<Ward>) {}

  /** Ward containing a point, or null. Used by MOH-204 to tag stories. */
  findByPoint(lng: number, lat: number) {
    return this.model
      .findOne({ geometry: { $geoIntersects: { $geometry: { type: 'Point', coordinates: [lng, lat] } } } })
      .select('-geometry')
      .lean();
  }

  /** Name search for the manual fallback selector (MOH-107). */
  search(q: string, limit = 10) {
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.model.find({ name: new RegExp(safe, 'i') }).select('-geometry').limit(limit).lean();
  }
}