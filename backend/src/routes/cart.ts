import { Router, Response } from "express";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { addToCart, getCart, updateCartItemQuantity, removeFromCart } from "../data/carts";
import { products } from "../data/products";

const router = Router();

router.post("/add-to-cart", authenticateToken, (req: AuthRequest, res: Response) => {
    const { productId } = req.body;
    const username = req.user?.username;

    if (!productId) {
        return res.status(400).json({ error: "Product ID is required" });
    }

    if (!username) {
        return res.status(401).json({ error: "User not authenticated" });
    }

    addToCart(username, productId);

    console.log(`User ${username} added product ${productId} to cart`);

    res.json({ message: "Product added to cart", cart: getCart(username) });
});

router.get("/cart", authenticateToken, (req: AuthRequest, res: Response) => {
    const username = req.user?.username;

    if (!username) {
        return res.status(401).json({ error: "User not authenticated" });
    }

    const cartItems = getCart(username);

    // Enrich cart items with full product details
    const enrichedCart = cartItems.map(item => {
        const product = products.find(p => p.id === item.productId);
        return {
            ...item,
            product: product || null
        };
    });

    res.json({ cart: enrichedCart });
});

router.put("/cart/update", authenticateToken, (req: AuthRequest, res: Response) => {
    const { productId, quantity } = req.body;
    const username = req.user?.username;

    if (!username) {
        return res.status(401).json({ error: "User not authenticated" });
    }

    if (productId === undefined || quantity === undefined) {
        return res.status(400).json({ error: "Product ID and quantity are required" });
    }

    updateCartItemQuantity(username, productId, quantity);

    console.log(`User ${username} updated product ${productId} to quantity ${quantity}`);

    res.json({ message: "Cart updated", cart: getCart(username) });
});

router.delete("/cart/remove/:productId", authenticateToken, (req: AuthRequest, res: Response) => {
    const productIdParam = req.params.productId;
    const productId = parseInt(Array.isArray(productIdParam) ? productIdParam[0] : productIdParam);
    const username = req.user?.username;

    if (!username) {
        return res.status(401).json({ error: "User not authenticated" });
    }

    if (isNaN(productId)) {
        return res.status(400).json({ error: "Invalid product ID" });
    }

    removeFromCart(username, productId);

    console.log(`User ${username} removed product ${productId} from cart`);

    res.json({ message: "Item removed from cart", cart: getCart(username) });
});

export default router;
