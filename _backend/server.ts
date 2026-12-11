import { Elysia } from 'elysia';
import { registerHandleError, registerOverrideHttpMethod } from '@/externals/utils/elysia';
import DocumentFolderController from './controllers/DocumentFolderController';
import DocumentFileController from './controllers/DocumentFileController';
import DocumentAccessController from './controllers/DocumentAccessController';

const server = new Elysia({ prefix: '/document/api' });

registerHandleError(server);
registerOverrideHttpMethod(server);

server
  .use(DocumentFolderController)
  .use(DocumentFileController)
  .use(DocumentAccessController);

export default server;
