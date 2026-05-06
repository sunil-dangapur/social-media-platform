import { BasePlatform, PublishPayload, PublishResponse } from './base.platform'

export class TelegramPlatform extends BasePlatform {
  name = 'telegram'

  private token = this.env.TELEGRAM_BOT_TOKEN
  private chatId = this.env.TELEGRAM_CHAT_ID

  async authenticate(): Promise<void> {
    if (!this.token) throw new Error('Telegram token missing')
    if (!this.chatId) throw new Error('Telegram chat ID missing')
  }

  async publish(payload: PublishPayload): Promise<PublishResponse> {
    try {
      const url = `https://api.telegram.org/bot${this.token}/sendMessage`

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: this.chatId,
          text: payload.content,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        return {
          success: false,
          platform: this.name,
          error: data,
        }
      }

      return {
        success: true,
        platform: this.name,
        data,
      }
    } catch (error) {
      return {
        success: false,
        platform: this.name,
        error,
      }
    }
  }
}