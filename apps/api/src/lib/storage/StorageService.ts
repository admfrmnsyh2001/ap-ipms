import { DomainError } from '@lib/fw/DomainError.js';
import { nanoid } from 'nanoid';
import fs from 'node:fs';
import path from 'node:path';

export interface FileUploadInfo {
  name: string;
  src: string;
}

export interface FileInfo {
  bucket: string;
  id: string;
  name: string;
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
        const name = file.name;
        const dest = path.join(this.uploadDir, bucket, id, name);
        const destDir = path.dirname(dest);

        fs.mkdirSync(destDir, { recursive: true });

        await new Promise<void>((resolve, reject) => {
          const readStream = fs.createReadStream(file.src);
          const writeStream = fs.createWriteStream(dest);
          readStream.pipe(writeStream);
          writeStream.on('error', reject);
          writeStream.on('close', resolve);
        });

        return {
          bucket,
          id,
          name,
        };
      }),
    );

    return result;
  }
}
