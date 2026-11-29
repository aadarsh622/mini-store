import { useState } from 'react';
import CheckoutGate from '../components/checkout/CheckoutGate.jsx';
import { usePaymentSession } from '../features/checkout/usePaymentSession.js';

const UPI_APPS = [
  { id: 'phonepe', name: 'PhonePe', logo: '📱', color: '#5F0BAC', upiId: 'ministore@upi' },
  { id: 'paytm', name: 'Paytm', logo: '💰', color: '#00BA7C', upiId: 'ministore@paytm' },
  { id: 'gpay', name: 'Google Pay', logo: '🔵', color: '#4285F4', upiId: 'ministore@gpay' },
  { id: 'bhim', name: 'BHIM', logo: '🇮🇳', color: '#0066B1', upiId: 'ministore@bhim' },
];

const UPI_QR =
  'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=upi%3A%2F%2Fpay%3Fpa%3Dministore%40upi%26pn%3DMini%20Store%26tr%3DORDER123%26cu%3DINR%26mn%3D1499';

const UpiPayment = () => {
  const { cartItems, isAuthenticated, isEmpty, total, processing, placeOrder } = usePaymentSession();
  const [selectedApp, setSelectedApp] = useState(null);

  if (!isAuthenticated || isEmpty) {
    return <CheckoutGate title="UPI Payment" isAuthenticated={isAuthenticated} isEmpty={isEmpty} />;
  }

  const handleAppSelect = (app) => {
    setSelectedApp(app);
  };

  const handlePayment = () => {
    if (!selectedApp) return;
    placeOrder('upi', {
      successMessage: `Payment initiated via ${selectedApp.name}! Order placed.`,
    });
  };

  return (
    <div className="main">
      <div className="upiPaymentWrap">
        <h1 className="pageTitle">UPI Payment</h1>

        <div className="upiPaymentGrid">
          <div className="upiPaymentForm">
            <section>
              <h2 className="checkoutSectionTitle">Choose a UPI App</h2>
              <div className="upiAppGrid">
                {UPI_APPS.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    className={`upiAppCard ${selectedApp?.id === app.id ? 'selected' : ''}`}
                    onClick={() => handleAppSelect(app)}
                  >
                    <span className="upiAppLogo" style={{ background: app.color }}>
                      {app.logo}
                    </span>
                    <span className="upiAppName">{app.name}</span>
                    <span className="upiAppUpiId">{app.upiId}</span>
                  </button>
                ))}
              </div>
            </section>

            <section>
              <h2 className="checkoutSectionTitle">Or Scan QR Code</h2>
              <div className="upiQrWrap">
                <img src={UPI_QR} alt="UPI QR Code" className="upiQrImage" />
                <p className="upiQrHint">Scan with any UPI app to pay ₹{total.toFixed(2)}</p>
              </div>
            </section>

            <button
              type="button"
              className="btn checkoutSubmit"
              disabled={!selectedApp || processing}
              onClick={handlePayment}
            >
              {processing
                ? 'Processing...'
                : `Pay ₹${total.toFixed(2)} via ${selectedApp ? selectedApp.name : 'UPI'}`}
            </button>
          </div>

          <aside className="checkoutSummary">
            <h2 className="checkoutSectionTitle">Order Summary</h2>
            <div className="summaryItems">
              {cartItems.map((item) => (
                <div key={item.productId} className="summaryItem">
                  <span className="summaryName">
                    {item.product?.name || item.product?.title || 'Product'} × {item.quantity}
                  </span>
                  <span className="summaryPrice">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="summaryDivider" />
            <div className="summaryRow">
              <span>Subtotal</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            <div className="summaryRow">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="summaryTotal">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            <div className="cardSecurityNote">
              🔒 UPI payments are processed securely through your chosen app.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default UpiPayment;
