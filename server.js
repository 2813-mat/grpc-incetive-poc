const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const express = require('express');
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
const service = proto.platform.v1.RequestMetadataService;

const requestMetadataServiceImpl = {
  getMetadata: (call, callback) => {
    const { authorization, resource_uuid } = call.request;

    console.log('Auth recebido:', authorization);
    console.log('Resource UUID:', resource_uuid);

    const response = {
      logged_user: {
        id: 1,
        name: 'Mateus Bispo',
        first_name: 'Mateus',
        last_name: 'Bispo',
        email: 'mateus@example.com',
        uuid: 'user-123',
        organizations: [
          {
            uuid: 'org-1',
            name: 'IncentiveMe',
            fantasy_name: 'Incentive',
            environments: [
              { name: 'Production', uuid: 'env-prod' },
              { name: 'Staging', uuid: 'env-staging' },
            ],
          },
        ],
        roles: [{ name: 'admin', description: 'Administrador do sistema' }],
        permissions: [{ name: 'read', role_inheritance_id: 1 }],
        mobile_verified: true,
        email_verified: true,
        created_at: { seconds: Math.floor(Date.now() / 1000), nanos: 0 },
      },
      resource_lineage: [
        {
          resource_uuid: resource_uuid || 'unknown',
          parent_uuid: 'parent-xyz',
          resource_kind: 'project',
          resource_kind_key: 'project-key',
          resource_name: 'Projeto Teste',
        },
      ],
      resource_offspring: [],
    };

    callback(null, response);
  },
};

const grpcServer = new grpc.Server();
grpcServer.addService(service.service, requestMetadataServiceImpl);

grpcServer.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) {
    console.error('Erro ao iniciar gRPC Server:', err);
    return;
  }
  console.log(`Servidor gRPC rodando em 0.0.0.0:${port}`);
});

