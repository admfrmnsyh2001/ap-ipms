import type { AuthenticationClient, RestClient } from '@directus/sdk';

// biome-ignore lint/suspicious/noExplicitAny: any schema
export type DirectusRestClient = RestClient<any>;

// biome-ignore lint/suspicious/noExplicitAny: any schema
export type DirectusAuthClient = RestClient<any> & AuthenticationClient<any>;
