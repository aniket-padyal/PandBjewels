
// import { PRODUCTS } from "@/lib/constants";
import ProductCard from "@/components/common/ProductCard";

const FeaturedProduct = () => {
  return (
    <section className=" ">
      <p className="text-2xl font-bold px-4 sm-px-10 my-2 text-black ">
        Products we offer
      </p>

      <ProductCard />
    </section>
  );
};

export default FeaturedProduct;
