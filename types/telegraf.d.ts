import 'telegraf';

declare module 'telegraf' {
    interface Telegraf<C extends Context> {
        sendMessageToUser: typeof import('#controllers/telegramBotController.js').default.sendMessageToUser;
    }
}