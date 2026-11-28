const categoryName = (product) => {
  if (typeof product.category === 'object' && product.category !== null) {
    return product.category.name || '';
  }
  return product.category || '';
};

const priceOf = (product) => product.discountPrice || product.price || 0;

const ratingOf = (product) => {
  if (typeof product.rating === 'object' && product.rating !== null) {
    return product.rating.rate ?? 0;
  }
  return Number(product.rating) || 0;
};

export function filterProducts(products, { search = '', category = 'All', sort = 'default' } = {}) {
  let result = products;

  if (search.trim()) {
    const query = search.toLowerCase();
    result = result.filter((product) => {
      const title = (product.name || product.title || '').toLowerCase();
      const description = (product.description || '').toLowerCase();
      return (
        title.includes(query) ||
        categoryName(product).toLowerCase().includes(query) ||
        description.includes(query)
      );
    });
  }

  if (category !== 'All') {
    result = result.filter(
      (product) => categoryName(product).toLowerCase() === category.toLowerCase()
    );
  }

  if (sort === 'price-asc') {
    result = [...result].sort((a, b) => priceOf(a) - priceOf(b));
  } else if (sort === 'price-desc') {
    result = [...result].sort((a, b) => priceOf(b) - priceOf(a));
  } else if (sort === 'rating') {
    result = [...result].sort((a, b) => ratingOf(b) - ratingOf(a));
  }

  return result;
}
