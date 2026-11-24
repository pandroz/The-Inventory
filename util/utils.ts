import _ from 'lodash';
import ShoppingManager from "#models/shoppingManager.js";

type ShoppingManagerDoc = InstanceType<typeof ShoppingManager>;

export const formatShoppingList = (items: Array<ShoppingManagerDoc>) => {
    if (items.length === 0) {
        return '🛒 Your shopping list is empty!';
    }

    let message = '╔══════🛒 Shopping List ═════╗\n\n';

    items.forEach((item: ShoppingManagerDoc, index: number) => {
        message += `  ${index + 1}│ <b>${item.itemName}</b>\n`;
        message += `   ╰─ Quantità: <code>${item.itemQty}</code>\n\n`;
    });

    message += `╚═══════════════════════╝\n`;
    message += `📦 Totale: <b>${items.length}</b> cose da comprare`;

    return message;
}

export default {
    formatShoppingList
}