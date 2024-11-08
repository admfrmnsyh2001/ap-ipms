import type { Context, Middleware } from 'koa';
import type { FileUploadInfo, StorageService } from './StorageService.js';
import Router from 'koa-tree-router';
import formidable from 'formidable';
import { DomainError } from '@lib/fw/DomainError.js';

export function storage(service: StorageService, basePath = '/storage'): Middleware {
  const router = new Router();
  const group = router.newGroup(basePath);

  group.post('/upload', async (ctx) => {
    const { bucket, files } = await parseUploadData(ctx);

    const result = await service.upload(bucket, files);
    ctx.status = 200;
    ctx.body = result;
  });

  const routes = router.routes();

  return async (ctx, next) => {
    if (!ctx.url.startsWith(basePath)) {
      return next();
    }

    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
    await routes(ctx as any, next);
  };
}

async function parseUploadData(ctx: Context) {
  const form = formidable();
  let formFiles: formidable.Files<string>;
  let bucket: string;
  try {
    const parsed = await form.parse(ctx.req);
    bucket = parsed[0].bucket?.[0] ?? '/';
    formFiles = parsed[1];
  } catch (err) {
    console.error('parse upload data err:', err);
    throw new DomainError('failed to upload');
  }

  const files: FileUploadInfo[] = [];
  for (const ffiles of Object.values(formFiles)) {
    if (!ffiles) {
      throw new DomainError('invalid files');
    }

    for (const file of ffiles) {
      if (!file.originalFilename) {
        throw new DomainError('invalid original filename');
      }

      files.push({
        name: file.originalFilename,
        src: file.filepath,
      });
    }
  }

  return {
    bucket,
    files,
  };
}
