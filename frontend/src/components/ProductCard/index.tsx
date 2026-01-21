import styles from "./ProductCard.module.css";

type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
};

type ProductCardProps = {
  product: Product;
  quantityInCart?: number;
  onAddToCart?: (productId: number) => void;
  onUpdateQuantity?: (productId: number, newQuantity: number) => void;
};

const ProductCard = ({ product, quantityInCart = 0, onAddToCart, onUpdateQuantity }: ProductCardProps) => {
  return (
    <div className={styles.card}>
      <h3 className={styles.name}>{product.name}</h3>
      <span className={styles.category}>{product.category}</span>
      <p className={styles.description}>{product.description}</p>
      <p className={styles.price}>${product.price.toFixed(2)}</p>

      {quantityInCart === 0 ? (
        <button
          className={styles.button}
          onClick={() => onAddToCart?.(product.id)}
        >
          Add to Cart
        </button>
      ) : (
        <div className={styles.qtyControls}>
          <button
            className={styles.qtyButton}
            onClick={() => onUpdateQuantity?.(product.id, quantityInCart - 1)}
          >
            −
          </button>
          <span className={styles.qtyValue}>{quantityInCart}</span>
          <button
            className={styles.qtyButton}
            onClick={() => onUpdateQuantity?.(product.id, quantityInCart + 1)}
          >
            +
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductCard;
