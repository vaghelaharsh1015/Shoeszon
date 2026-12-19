import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { logActivity } from '../../utils/activityLogger';

export default function ProductDetailsAccordion({ product, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="accordion">
      <button
        type="button"
        className="accordion-trigger"
        onClick={() => {
          const next = !isOpen;
          logActivity('PRODUCT', next ? 'Expanded details' : 'Collapsed details', {
            productId: product.id,
            name: product.name,
          });
          setIsOpen(next);
        }}
        aria-expanded={isOpen}
      >
        <span>Product Details</span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>

      {isOpen && (
        <div className="accordion-content">
          <p>{product.description}</p>
          {product.details && (
            <dl className="accordion-specs">
              <dt>Upper</dt>
              <dd>{product.details.upper}</dd>
              <dt>Midsole</dt>
              <dd>{product.details.midsole}</dd>
              <dt>Outsole</dt>
              <dd>{product.details.outsole}</dd>
              <dt>Origin</dt>
              <dd>{product.details.origin}</dd>
              <dt>SKU</dt>
              <dd>{product.sku}</dd>
            </dl>
          )}
        </div>
      )}
    </div>
  );
}
