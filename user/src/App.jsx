import React from "react";
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./AppRoutes";

import { AuthProvider } from "./userApp/features/auth/context/UserContext";
import { CartProvider } from "./userApp/features/cart/context/CartContext";
import { ProductProvider } from "./userApp/features/product/context/ProductContext";

const App = () => {
  return (
    <BrowserRouter>
      <ProductProvider>
        <AuthProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AuthProvider>
      </ProductProvider>
    </BrowserRouter>
  );
};

export default App;
