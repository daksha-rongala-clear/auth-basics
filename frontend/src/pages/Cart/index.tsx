import { useState, useEffect } from "react";
import { useApi } from "../../hooks/useApi";
import styles from "./Cart.module.css";

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
};

type CartItem = {
  productId: number;
  quantity: number;
  product: Product | null;
};

const Cart = () => {
  const { apiFetch } = useApi();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCart = async () => {
    try {
      const response = await apiFetch("/cart");

      if (!response.ok) {
        if (response.status !== 401) {
          const data = await response.json();
          throw new Error(data.error || "Failed to fetch cart");
        }
        return;
      }

      const data = await response.json();
      setCart(data.cart);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [apiFetch]);

  const handleUpdateQuantity = async (productId: number, newQuantity: number) => {
    try {
      const response = await apiFetch("/cart/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: newQuantity }),
      });

      if (response.ok) {
        await fetchCart();
      }
    } catch (err) {
      console.error("Failed to update quantity:", err);
    }
  };

  const handleRemoveItem = async (productId: number) => {
    try {
      const response = await apiFetch(`/cart/remove/${productId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchCart();
      }
    } catch (err) {
      console.error("Failed to remove item:", err);
    }
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => {
      if (item.product) {
        return total + item.product.price * item.quantity;
      }
      return total;
    }, 0);
  };

  if (loading) {
    return <div className={styles.loading}>Loading cart...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Shopping Cart</h1>
      {cart.length === 0 ? (
        <div className={styles.empty}>Your cart is empty</div>
      ) : (
        <div className={styles.cartContent}>
          <div className={styles.itemsTable}>
            <div className={styles.tableHeader}>
              <span className={styles.columnProduct}>Product</span>
              <span className={styles.columnPrice}>Price</span>
              <span className={styles.columnQty}>Quantity</span>
              <span className={styles.columnSubtotal}>Subtotal</span>
              <span className={styles.columnActions}>Actions</span>
            </div>
            {cart.map((item) => {
              if (!item.product) {
                return (
                  <div key={item.productId} className={styles.item}>
                    <span className={styles.itemName}>
                      Product not found (ID: {item.productId})
                    </span>
                  </div>
                );
              }

              const subtotal = item.product.price * item.quantity;

              return (
                <div key={item.productId} className={styles.item}>
                  <div className={styles.columnProduct}>
                    <span className={styles.itemName}>{item.product.name}</span>
                    <span className={styles.itemDesc}>{item.product.description}</span>
                    <span className={styles.itemCategory}>{item.product.category}</span>
                  </div>
                  <span className={styles.columnPrice}>
                    ${item.product.price.toFixed(2)}
                  </span>
                  <div className={styles.columnQty}>
                    <div className={styles.qtyControls}>
                      <button
                        className={styles.qtyButton}
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className={styles.qtyValue}>{item.quantity}</span>
                      <button
                        className={styles.qtyButton}
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <span className={styles.columnSubtotal}>
                    ${subtotal.toFixed(2)}
                  </span>
                  <div className={styles.columnActions}>
                    <button
                      className={styles.removeButton}
                      onClick={() => handleRemoveItem(item.productId)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.totalSection}>
            <div className={styles.totalRow}>
              <span className={styles.totalLabel}>Total:</span>
              <span className={styles.totalAmount}>
                ${calculateTotal().toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
