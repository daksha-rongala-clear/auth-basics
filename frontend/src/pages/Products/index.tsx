import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useApi } from "../../hooks/useApi";
import ProductCard from "../../components/ProductCard";
import toast from "react-hot-toast";
import { isLoggedIn } from "../../utils";
import styles from "./Products.module.css";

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
};

const Products = () => {
  const { apiFetch } = useApi();
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCart = async () => {
    if (!isLoggedIn()) {
      return;
    }

    try {
      const response = await apiFetch("/cart");
      if (response.ok) {
        const data = await response.json();
        setCart(data.cart.map((item: any) => ({ 
          productId: item.productId, 
          quantity: item.quantity 
        })));
      }
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    }
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await apiFetch("/products");
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    fetchCart();
  }, [apiFetch]);

  const getProductQuantityInCart = (productId: number): number => {
    const cartItem = cart.find(item => item.productId === productId);
    return cartItem ? cartItem.quantity : 0;
  };

  const handleAddToCart = async (productId: number) => {
    if (!isLoggedIn()) {
      toast.error("You need to login to perform this action.", {
        duration: 3000,
      });
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    const response = await apiFetch("/add-to-cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });

    if (response.ok) {
      toast.success("Added to cart!", {
        duration: 2000,
      });
      await fetchCart();
    }
  };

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

  if (loading) {
    return <div className={styles.loading}>Loading products...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Products</h1>
      <div className={styles.grid}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            quantityInCart={getProductQuantityInCart(product.id)}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
          />
        ))}
      </div>
    </div>
  );
};

export default Products;
