import type { Context } from 'koa';
import type { FileUploadInfo, StorageService } from './StorageService.js';
import Router from 'koa-tree-router';
import formidable from 'formidable';
import { DomainError } from '@lib/fw/DomainError.js';
import { NotFoundError } from '@lib/fw/NotFoundError.js';

export function storage(service: StorageService, basePath = '/storage') {
  const router = new Router();
  const group = router.newGroup(basePath);

  group.post('/upload', async (ctx) => {
    const { bucket, files } = await parseUploadData(ctx);

    const result = await service.upload(bucket, files);

    ctx.status = 200;
    ctx.body = result;
  });

  group.get('/files/*path', async (ctx) => {
    const download = ctx.query.download !== undefined;

    const path = decodeURIComponent(ctx.params.path);
    if (path.endsWith('.info.json')) {
      throw new NotFoundError();
    }

    const info = await service.info(path);
    const stream = await service.stream(path);

    if (download) {
      ctx.set('Content-Disposition', `attachment; filename=${info.name}`);
      ctx.set('Content-Type', 'application/octet-stream');
    } else {
      ctx.set('Content-Type', info.mime);
    }

    ctx.status = 200;
    ctx.body = stream;
  });

  group.get('/infos/*path', async (ctx) => {
    const path = decodeURIComponent(ctx.params.path);
    if (path.endsWith('.info.json')) {
      throw new NotFoundError();
    }

    const info = await service.info(path);

    ctx.status = 200;
    ctx.body = info;
  });

  return router.routes();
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
        mime: file.mimetype ?? 'application/octet-stream',
        size: file.size,
      });
    }
  }

  return {
    bucket,
    files,
  };
}
