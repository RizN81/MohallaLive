/*
https://docs.nestjs.com/modules
*/

import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { GeofencedAlert, GeofencedAlertSchema } from "./schemas/alert.schema";

@Module({
 imports: [MongooseModule.forFeature([{ name: GeofencedAlert.name, schema: GeofencedAlertSchema }])],
  exports: [MongooseModule],
  controllers: [],
  providers: [],
})
export class AlertsModule {}
