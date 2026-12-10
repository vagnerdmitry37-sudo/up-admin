import { Params } from '@angular/router';

export interface PageRecord {
  label: string;
  link: string;
  queryParams: Params;
}

export interface PageData {
  record: PageRecord;
}

export const PAGE_DATA_KEY = 'page';
