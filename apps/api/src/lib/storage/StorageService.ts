import { DomainError } from '@lib/fw/DomainError.js';
import { NotFoundError } from '@lib/fw/NotFoundError.js';
import { nanoid } from 'nanoid';
import fs from 'node:fs';
import fsPromise from 'node:fs/promises';
import path from 'node:path';

export interface FileUploadInfo {
  src: string;
  name: string;
  mime: string;
  size: number;
}

export interface FileInfo {
  bucket: string;
  id: string;
  name: string;
  mime: string;
  size: number;
}

export class StorageService {
  constructor(private uploadDir = 'uploads') {}

  async upload(bucket: string, files: FileUploadInfo[]): Promise<FileInfo[]> {
    if (files.length === 0) {
      throw new DomainError('empty files to upload');
    }

    const result = await Promise.all(
      files.map(async (file) => {
        const id = nanoid();
        const { name, mime, size } = file;

        const filePath = path.join(this.uploadDir, bucket, id, name);
        const destDir = path.dirname(filePath);
        const infoPath = path.join(destDir, '.info.json');

        await fsPromise.mkdir(destDir, { recursive: true });

        await new Promise<void>((resolve, reject) => {
          const readStream = fs.createReadStream(file.src);
          const writeStream = fs.createWriteStream(filePath);
          readStream.pipe(writeStream);
          writeStream.on('error', reject);
          writeStream.on('close', resolve);
        });

        const info: FileInfo = {
          bucket,
          id,
          name,
          mime,
          size,
        };

        await fsPromise.writeFile(infoPath, JSON.stringify(info, null, 2));

        return info;
      }),
    );

    return result;
  }

  async stream(filepath: string) {
    const fp = path.join(this.uploadDir, filepath);
    if (!fs.existsSync(fp)) {
      throw new NotFoundError();
    }
    return fs.createReadStream(fp);
  }

  async info(filepath: string): Promise<FileInfo> {
    const fp = path.join(this.uploadDir, filepath);
    const infoPath = path.join(path.dirname(fp), '.info.json');
    if (!fs.existsSync(infoPath)) {
      throw new NotFoundError();
    }

    return JSON.parse(await fsPromise.readFile(infoPath, 'utf8'));
  }
}
