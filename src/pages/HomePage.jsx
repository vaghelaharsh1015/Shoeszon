import { useEffect, useState } from 'react';
import { productService } from '../services/productService';
import Circular360Carousel from '../components/carousel/Circular360Carousel';
import Loader from '../components/common/Loader';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    productService
      .getAllProducts()
      .then((data) => {
        if (active) {
          setProducts(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Unable to load sneakers');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader label="Loading 3D Showcase..." />;
  }

  if (error) {
    return (
      <div
        className="container"
        style={{ padding: '64px 0', textAlign: 'center' }}
      >
        <p>{error}</p>
      </div>
    );
  }

  return <Circular360Carousel products={products} />;
}
