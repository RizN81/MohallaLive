import { MongooseModule } from '@nestjs/mongoose';
import { Ward, WardSchema } from './schemas/ward.schema';
import { WardsService } from './wards.service';
/*
https://docs.nestjs.com/modules
*/

import { Module } from '@nestjs/common';

@Module({
    imports: [MongooseModule.forFeature([{ name: Ward.name, schema: WardSchema }])],
  providers: [WardsService],
  exports: [WardsService],
})
export class WardsModule {}
