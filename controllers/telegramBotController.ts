import _ from "lodash";

import TgUser from "#models/tgUser.js";
import ShoppingManager from "#models/shoppingManager.js";
import utils from "#util/utils.js";
import tgUser from "#models/tgUser.js";

import { Context } from "telegraf";

export const startBot = async (ctx) => {
	try {
		// Store or update user in database
		await TgUser.findOneAndUpdate(
			{
				telegramId: ctx.from.id,
			},
			{
				telegramId: ctx.from.id,
				username: ctx.from.username,
				firstName: ctx.from.first_name,
				lastName: ctx.from.last_name,
				isActive: true,
			},
			{
				upsert: true,
				new: true,
			},
		);

		await ctx.reply(`Benvenuto ${ctx.from.first_name}! Sei ora registrato per ricevere notifiche.`);
	} catch (error) {
		console.error("Error saving user:", error);
		await ctx.reply("Si è verificato un errore. Riprova più tardi.");
	}
};

export const stopBot = async (ctx) => {
	try {
		await TgUser.findOneAndUpdate(
			{
				telegramId: ctx.from.id,
			},
			{
				isActive: false,
				lastActive: Date.now(),
			},
		);
		await ctx.reply("You will no longer receive notifications. Use /start to subscribe again.");
	} catch (error) {
		console.error("Error updating user:", error);
	}
};

export const getInfo = (ctx) => {
	const info = `
User ID: ${ctx.from.id}
Username: ${ctx.from.username || "Not set"}
First Name: ${ctx.from.first_name}`;
	ctx.reply(info);
};

export const getHelp = (ctx) => {
	ctx.reply(`Commands:
		/start - Start bot
		/help - Show help
		/info - Get info
		/list - Get shopping list
		/GG - Sei ggReeck`);
	};

export const getShoppingList = (ctx) => {
	let list = ShoppingManager.find()
		.populate("item")
		.sort({ buyPriority: -1 })
		.then((result) => {
			ctx.replyWithHTML(utils.formatShoppingList(result));
		});
};

export const getGG = (ctx) => {
	ctx.reply("HAI RAGIONE!");
};

/**
 * Send a message to a user with the given Telegram ID
 * @param {import('telegraf').Telegraf} bot - The Telegram bot
 * @param {number} telegramId - The Telegram ID of the user
 * @param {string} message - The message to send
 * @returns {Promise<{success: boolean, error?: string}>} - A promise that resolves to an object with a success flag and an optional error message
 */
export const sendMessageToUser = async (bot, telegramId, message) => {
	try {
		await bot.telegram.sendMessage(telegramId, message, {
			parse_mode: "HTML",
		});

		return { success: true };
	} catch (error: any) {
		console.error(`Failed to send message to ${telegramId}:`, error);

		// If user blocked the bot, mark as inactive
		if (error.response && error.response.error_code === 403) {
			await tgUser.findOneAndUpdate(
				{
					telegramId: telegramId,
				},
				{
					isActive: false,
					hasBlockedBot: true,
				},
			);
		}

		return {
			success: false,
			error: error.message,
		};
	}
};

export default {
	startBot,
	stopBot,
	getInfo,
	getHelp,
	getShoppingList,
	getGG,
	sendMessageToUser,
};
