export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS' | 'WS' | 'GQL';

export type BodyType = 'none' | 'json' | 'xml' | 'form' | 'formData' | 'raw' | 'binary';

export type AuthType = 'none' | 'bearer' | 'basic' | 'apikey' | 'oauth2';

export type RequestTab = 'params' | 'headers' | 'body' | 'auth' | 'tests' | 'pre-request';

export type ResponseTab = 'body' | 'headers' | 'cookies' | 'tests' | 'timeline';

export type ViewType = 'collections' | 'history' | 'environments' | 'documentation' | 'team';

export type ThemeMode = 'dark' | 'light';

export interface KeyValue {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
  description: string;
}

export interface BodyConfig {
  type: BodyType;
  content: string;
  rawLanguage: string;
}

export interface AuthConfig {
  type: AuthType;
  bearerToken: string;
  basicUsername: string;
  basicPassword: string;
  apikeyKey: string;
  apikeyValue: string;
  apikeyAddTo: 'header' | 'query';
}

export interface RequestItem {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  headers: KeyValue[];
  params: KeyValue[];
  body: BodyConfig;
  auth: AuthConfig;
  tests: string;
  preRequest: string;
  collectionId: string;
  saved: boolean;
}

export interface Folder {
  id: string;
  name: string;
  requestIds: string[];
  collapsed: boolean;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  color: string;
  requests: RequestItem[];
  folders: Folder[];
  collapsed: boolean;
}

export interface Environment {
  id: string;
  name: string;
  variables: KeyValue[];
  active: boolean;
}

export interface ResponseData {
  status: number;
  statusText: string;
  time: number;
  size: number;
  headers: Record<string, string>;
  body: string;
  contentType: string;
}

export interface HistoryEntry {
  id: string;
  method: HttpMethod;
  url: string;
  response: ResponseData;
  timestamp: number;
}

export interface Tab {
  id: string;
  requestId: string;
  name: string;
  method: HttpMethod;
  unsaved: boolean;
}

export interface DocPage {
  id: string;
  title: string;
  content: string;
  collectionId: string;
  lastUpdated: number;
}
