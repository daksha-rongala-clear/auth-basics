export interface CartItem {
    productId: number;
    quantity: number;
}

export interface UserCart {
    username: string;
    items: CartItem[];
}

// In-memory storage for user carts
export const carts: Record<string, CartItem[]> = {};

export const addToCart = (username: string, productId: number): void => {
    if (!carts[username]) {
        carts[username] = [];
    }

    const existingItem = carts[username].find((item) => item.productId === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        carts[username].push({ productId, quantity: 1 });
    }
};

export const getCart = (username: string): CartItem[] => {
    return carts[username] || [];
};

export const clearCart = (username: string): void => {
    carts[username] = [];
};

export const updateCartItemQuantity = (username: string, productId: number, quantity: number): void => {
    if (!carts[username]) {
        return;
    }

    const item = carts[username].find((item) => item.productId === productId);

    if (item) {
        if (quantity <= 0) {
            // Remove item if quantity is 0 or less
            carts[username] = carts[username].filter((item) => item.productId !== productId);
        } else {
            item.quantity = quantity;
        }
    }
};

export const removeFromCart = (username: string, productId: number): void => {
    if (!carts[username]) {
        return;
    }

    carts[username] = carts[username].filter((item) => item.productId !== productId);
};
