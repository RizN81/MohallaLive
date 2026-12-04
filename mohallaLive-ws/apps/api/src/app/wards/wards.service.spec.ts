import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { Model } from 'mongoose';
import { Ward, WardSchema } from './schemas/ward.schema';
import { WardsService } from './wards.service';

const square = (w: number, s: number, e: number, n: number) => ({
  type: 'Polygon' as const,
  coordinates: [[[w, s], [e, s], [e, n], [w, n], [w, s]]],
});

describe('WardsService containment', () => {
  let mongod: MongoMemoryServer;
  let service: WardsService;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const mod = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongod.getUri()),
        MongooseModule.forFeature([{ name: Ward.name, schema: WardSchema }]),
      ],
      providers: [WardsService],
    }).compile();
    service = mod.get(WardsService);
    const model = mod.get<Model<Ward>>(getModelToken(Ward.name));
    await model.init();
    await model.insertMany([
      { ward_id: 'ward_a', name: 'Ward A', city: 'Test', geometry: square(73.78, 19.99, 73.80, 20.01) },
      { ward_id: 'ward_b', name: 'Ward B', city: 'Test', geometry: square(73.80, 19.99, 73.82, 20.01) },
    ]);
  }, 60000);

  afterAll(async () => { await mongod.stop(); });

  it('finds the ward containing a point', async () => {
    expect((await service.findByPoint(73.79, 20.0))?.ward_id).toBe('ward_a');
    expect((await service.findByPoint(73.81, 20.0))?.ward_id).toBe('ward_b');
  });

  it('returns null outside every ward', async () => {
    expect(await service.findByPoint(72.0, 19.0)).toBeNull();
  });

  it('does not throw for a point on a shared boundary', async () => {
    const hit = await service.findByPoint(73.80, 20.0);
    expect(['ward_a', 'ward_b']).toContain(hit?.ward_id);
  });

  it('searches by name', async () => {
    expect((await service.search('ward a')).length).toBe(1);
  });
});