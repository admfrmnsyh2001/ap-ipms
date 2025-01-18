import { BiostarClient } from '../lib/biostar2/BiostarClient.js';

export const BIOSTAR_HOST = process.env.BIOSTAR_HOST ?? 'localhost';
export const BIOSTAR_LOGINID = process.env.BIOSTAR_LOGINID ?? 'admin';
export const BIOSTAR_PASSWORD = process.env.BIOSTAR_PASSWORD ?? '';

let instance: Promise<BiostarClient>;

export function lookupBiostarClient(): Promise<BiostarClient> {
  if (!instance) {
    instance = (async() => {
      console.info('BIOSTAR_HOST', BIOSTAR_HOST);

      const client = new BiostarClient({
        host: BIOSTAR_HOST,
        rejectUnauthorized: false,
      });

      await client.login(BIOSTAR_LOGINID, BIOSTAR_PASSWORD, true);

      return client;
    })();
  }
  return instance;
}
