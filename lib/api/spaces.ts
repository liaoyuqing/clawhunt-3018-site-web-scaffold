import { tryGetJson, type ApiResult } from './client';

export type SiteSpace = {
  slug: string;
  name: string;
  district: string;
  areaSqm: number;
  capacity: number;
  summary: string;
  tags: string[];
};

export type SpaceList = { site: string; updatedAt: string; items: SiteSpace[] };

export const SPACES_PATH = '/site/spaces';
export const spacePath = (slug: string): string => SPACES_PATH + '/' + encodeURIComponent(slug);

export function fetchSpaces(): Promise<ApiResult<SpaceList>> {
  return tryGetJson<SpaceList>(SPACES_PATH);
}
