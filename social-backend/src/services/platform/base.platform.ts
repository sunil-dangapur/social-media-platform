export interface PublishPayload {
  content: string
}

export interface PublishResponse {
  success: boolean
  platform: string
  data?: any
  error?: any
}

export abstract class BasePlatform {
  abstract name: string

  constructor(protected env: any) {}

  abstract authenticate(): Promise<void>
  abstract publish(payload: PublishPayload): Promise<PublishResponse>
}