import type { EndpointExtensionContext } from '@directus/extensions';
import { lookupBiostarClient } from '../stores/biostarClient.js';
import { getUser } from '../lib/biostar2/user/getUser.js';
import type { BiostarClient } from '../lib/biostar2/BiostarClient.js';
import { checkFaceSpec } from '../lib/biostar2/user/checkFaceSpec.js';
import { registerFaceTemplate } from '../lib/biostar2/user/registerFaceTemplate.js';
import { deleteUser } from '../lib/biostar2/user/deleteUser.js';

const DIRECTUS_BASE_URL = 'http://localhost:8055';

interface User {
  userId: string;
  name: string;
  valid_from: string;
  valid_to: string;
}

interface ChangeFaceTemplateCommand {
  userId: string;
  photo: string;
}

export class BiostarUserManager {
  private assetBaseUrl: string;
  private userGroup: string;

  constructor(private ctx: EndpointExtensionContext) {
    this.assetBaseUrl = DIRECTUS_BASE_URL;
    // this.assetBaseUrl = ctx.env.APP_CENTRAL_URL;
    this.userGroup = ctx.env.APP_BIOSTAR_USER_GROUP || '1054';
  }

  async remove(userId: string) {
    try {
      const client = await lookupBiostarClient(this.ctx);
      await client.request(deleteUser(userId));
    } catch {}
  }

  async ensure(user: User) {
    const client = await lookupBiostarClient(this.ctx);
    const bUser = await this.getUser(client, user.userId);
    const start = new Date(user.valid_from).toJSON();
    const expiry = new Date(new Date(user.valid_to).getTime() + 1000 * 60 * 60 * 24).toJSON();

    if (bUser) {
      await client.request({
        method: 'PUT',
        url: `/users/${user.userId}`,
        body: {
          User: {
            name: user.name,
            user_group_id: { id: this.userGroup },
            start_datetime: start,
            expiry_datetime: expiry,
          },
        },
      });
      return;
    }

    await client.request({
      method: 'POST',
      url: '/users',
      body: {
        User: {
          user_id: user.userId,
          name: user.name,
          user_group_id: { id: this.userGroup },
          start_datetime: start,
          expiry_datetime: expiry,
        },
      },
    });
  }

  private async downloadPhotoAsBase64(photo: string) {
    const resp = await fetch(`${this.assetBaseUrl}/assets/${photo}`);
    if (!resp.ok) {
      throw new Error('invalid photo');
    }
    const buf = await resp.arrayBuffer();

    const base64Image = Buffer.from(buf).toString('base64');
    return base64Image;
  }

  private async getUser(client: BiostarClient, userId: string) {
    try {
      const user = await client.request(getUser(userId));
      return user;
    } catch {}
  }

  async changeFaceTemplate(cmd: ChangeFaceTemplateCommand) {
    const client = await lookupBiostarClient(this.ctx);
    const base64Photo = await this.downloadPhotoAsBase64(cmd.photo);
    const spec = await client.request(checkFaceSpec(base64Photo));
    await client.request(registerFaceTemplate(cmd.userId, spec.image));
  }
}
