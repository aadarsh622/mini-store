import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../../hooks/useAuth.js';
import { useCart } from '../../hooks/useCart.js';
import { orderService } from '../../services/order.service.js';
import { getErrorMessage } from '../../utils/errors.js';

const EMPTY_ADDRESS = {
  street: '',
  city: '',
  state: '',
  zipCode: '',
  country: 'India',
};

export function usePaymentSession() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [processing, setProcessing] = useState(false);

  const shippingAddress = location.state?.shippingAddress || EMPTY_ADDRESS;
  const total = Math.round(cartTotal * 100) / 100;

  const placeOrder = async (
    paymentMethod,
    { successMessage = 'Order placed.', clearCartAfter = false } = {}
  ) => {
    setProcessing(true);
    try {
      const response = await orderService.createOrder(shippingAddress, paymentMethod);
      if (!response.success) {
        toast.error(response.message || 'Payment failed');
        return false;
      }

      toast.success(successMessage);
      if (clearCartAfter) await clearCart();
      navigate('/orders');
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, 'Payment failed'));
      return false;
    } finally {
      setProcessing(false);
    }
  };

  return {
    cartItems,
    isAuthenticated,
    isEmpty: cartItems.length === 0,
    total,
    processing,
    placeOrder,
  };
}
