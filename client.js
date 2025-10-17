const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, 'proto', 'plataform', 'v1', 'metadata.proto');

const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
  includeDirs: [path.join(__dirname, 'proto')],
});

const proto = grpc.loadPackageDefinition(packageDef);

const rawAddress = process.env.GRPC_SERVER_URL || 'api-platform.icv.svc.cluster.local:3001';
const serverAddress = rawAddress;

const client = new proto.platform.v1.RequestMetadataService(
  serverAddress,
  grpc.credentials.createInsecure()
);


client.getMetadata(
  { authorization: 'Bearer abc123', resource_uuid: 'res-999' },
  (err, response) => {
    if (err) console.error('❌ Erro:', err);
    else console.dir(response, { depth: null });
  }
);
