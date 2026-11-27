import PropTypes from 'prop-types';
import ProductCard from "@/components/ui/product-card";
import { ProductPropType } from "@/types";

/**
 * A titled grid of pairs. Renders nothing when there are no items.
 */
const ProductList = ({ title, items }) => {
  if (items.length === 0) return null;

  return (
    <section>
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <ProductCard data={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

ProductList.propTypes = {
  title: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(ProductPropType).isRequired
};

export default ProductList;
