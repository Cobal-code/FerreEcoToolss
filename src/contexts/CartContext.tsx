import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "@/hooks/use-toast";
import { products as catalog } from "@/data/products";

export interface Product {
  id: number;
  name: string;
  shortDescription?: string; // Descripción corta comercial (2-3 líneas)
  price: number;
  originalPrice?: number; // Precio original antes del descuento
  category: string;
  image: string; // Imagen principal (para compatibilidad)
  images?: string[]; // Array de múltiples imágenes para carrusel
  description: string;
  stock: number;
  isOnSale?: boolean; // Si el producto está en oferta
}

export interface CartItem extends Product {
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // El carrito guardado solo conserva id y cantidad válidos: nombre, precio y existencias se
  // toman siempre del catálogo actual (evita precios desactualizados o manipulados en el navegador).
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ferreteria-cart") || "[]") as Array<{ id?: unknown; quantity?: unknown }>;
      if (!Array.isArray(saved)) return [];
      return saved.flatMap((entry) => {
        const product = catalog.find((p) => p.id === Number(entry?.id));
        if (!product || product.stock <= 0) return [];
        const quantity = Math.min(Math.max(1, Math.floor(Number(entry?.quantity) || 1)), product.stock);
        return [{ ...product, quantity }];
      });
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("ferreteria-cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          toast({
            title: "Cantidad máxima disponible",
            description: `Solo hay ${product.stock} unidades de ${product.name}.`,
          });
          return prevCart;
        }
        toast({
          title: "Producto actualizado",
          description: `${product.name} cantidad aumentada en el carrito`,
        });
        return prevCart.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      toast({
        title: "Producto agregado",
        description: `${product.name} añadido al carrito`,
      });
      if (product.stock <= 0) return prevCart;
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
    toast({
      title: "Producto eliminado",
      description: "Producto eliminado del carrito",
    });
  };

  const updateQuantity = (productId: number, quantity: number) => {
    // Validate quantity is a positive integer
    const validQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
    
    if (validQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === productId) {
          // Ensure quantity doesn't exceed stock
          const finalQuantity = Math.min(validQuantity, item.stock);
          return { ...item, quantity: finalQuantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("ferreteria-cart");
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
