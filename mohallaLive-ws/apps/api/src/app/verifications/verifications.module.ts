

import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { IncidentVerification, IncidentVerificationSchema } from "./schemas/verification.schema";

@Module({
 imports: [MongooseModule.forFeature([{ name: IncidentVerification.name, schema: IncidentVerificationSchema }])],
  exports: [MongooseModule],
  controllers: [],
  providers: [],
})
export class VerificationsModule {}
