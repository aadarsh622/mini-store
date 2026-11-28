export default function CheckoutGate({ title, isAuthenticated, isEmpty, children }) {
  if (!isAuthenticated) {
    return (
      <div className="main">
        <div className="page">
          <h1 className="pageTitle">{title}</h1>
          <div className="status error">Please login to continue.</div>
        </div>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="main">
        <div className="page">
          <h1 className="pageTitle">{title}</h1>
          <div className="status">
            Your cart is empty. <a href="/">Continue shopping</a>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
