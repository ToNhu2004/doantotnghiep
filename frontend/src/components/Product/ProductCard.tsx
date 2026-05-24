import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Star, Eye } from "lucide-react";
import { Product } from "../../types";
import { formatPrice, calcDiscount } from "../../lib/utils";
import { useCartStore, useWishlistStore, useAuthStore } from "../../store";
import { wishlistApi } from "../../lib/api";
import toast from "react-hot-toast";

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const { addItem } = useCartStore();
  const { toggle, isInWishlist } = useWishlistStore();
  const { user } = useAuthStore();

  const discount = calcDiscount(product.price, product.original_price);
  const inWishlist = isInWishlist(product.id);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error("Vui lòng đăng nhập để yêu thích sản phẩm");
      return;
    }
    toggle(product.id);
    try {
      if (inWishlist) {
        await wishlistApi.remove(product.id);
        toast.success("Đã xóa khỏi yêu thích");
      } else {
        await wishlistApi.add(product.id);
        toast.success("Đã thêm vào yêu thích!");
      }
    } catch {
      toggle(product.id); // revert on error
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) {
      toast.error("Sản phẩm đã hết hàng");
      return;
    }
    addItem(product);
    toast.success("Đã thêm vào giỏ hàng!");
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 hover:border-[#6B8FC4] hover:shadow-lg transition-all duration-200 group overflow-hidden relative flex flex-col">
      {/* Badges */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
        {discount > 0 && (
          <span className="bg-[#6B8FC4] text-white text-xs font-bold px-2 py-0.5 rounded">
            -{discount}%
          </span>
        )}
        {product.is_featured && (
          <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded">
            HOT
          </span>
        )}
        {product.stock === 0 && (
          <span className="bg-gray-500 text-white text-xs font-bold px-2 py-0.5 rounded">
            Hết hàng
          </span>
        )}
      </div>

      {/* Action buttons */}
      <div className="absolute top-2 right-2 z-10 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleWishlist}
          title={inWishlist ? "Xóa yêu thích" : "Thêm yêu thích"}
          className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-colors ${inWishlist ? "bg-[#6B8FC4] text-white" : "bg-white text-gray-600 hover:bg-[#6B8FC4] hover:text-white"}`}
        >
          <Heart size={14} fill={inWishlist ? "currentColor" : "none"} />
        </button>
        <Link
          to={`/products/${product.slug}`}
          title="Xem nhanh"
          className="w-8 h-8 rounded-full bg-white text-gray-600 hover:bg-gray-700 hover:text-white flex items-center justify-center shadow-md transition-colors"
        >
          <Eye size={14} />
        </Link>
      </div>

      {/* Image */}
      <Link to={`/products/${product.slug}`} className="block">
        <div className="relative overflow-hidden bg-gray-50 pt-[70%]">
          <img
            src={
              product.image_url ||
              "data:image/jpeg;base64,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"
            }
            alt={product.name}
            className="absolute inset-0 w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxAQDw8QEBINDxASExASDxAQEBEQEhAVFREWFhUVFhMYHTQgGBolHRUVITMhJTUrLi4uFx8zODMsNygtLisBCgoKDg0OGhAQGyseHx8tNS8tLS0wLSs3LS4tNi0tLS0vLS0uLS0tKy0tLS0rLS0tMCstLS0tLS0tLS0tLS0tLf/AABEIAOEA4QMBIgACEQEDEQH/xAAcAAEAAgIDAQAAAAAAAAAAAAAABQYEBwEDCAL/xABJEAACAQMBBQIJBA4KAwAAAAAAAQIDBBESBQYTITEicQcUI0FRYYGRsTNysrMVFiQlMjVSVHODk6HS8DRCQ0RigpSkwcJTtNH/xAAZAQEAAwEBAAAAAAAAAAAAAAAAAgMEAQX/xAAoEQEAAgECBAUFAQAAAAAAAAAAAQIRBBIDEzFhITNRUnEUIjJCoUH/2gAMAwEAAhEDEQA/AN4gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADSW9W815TvbmlTuK9NQqzisVG1zfJKOOWFyMGG9l9OSjCrcTlJ8kq08v8AdyLuTOMsH19c4w32DSNW82w12atWDfn8ZqNrn83B0qpt1/3qp7a1Rf8AQjs7r+df2S3oDS13dbdqqOLinS0rHk61WOr1vsnUqW3fzz/dVP4DmyPU51/ZLdwNKwobb/PF/qqn8BnUXtVJJ14yfnfj1ZZ9mjkNkernPv7JbcBqnVtNf2sf9fW/hPhXe1oSbhVptOONM7ipVWc9VmPIbe5z7eyW2QaWvb3a1OGviV5Rim5ypV3Ux/icH2ku5Y9LImW9V91V1cNcv7R/ElHDz/qi+v2Ti1Jhv8EDuNezr7PoVZuUpS4jzKTk8cSWE5PrhYWfUTxXMYnDdS26sW9QAHEgAAAAAAAAAAAAAAAAAAeeN9pKO0b5voq0888Er4P6VOcJ1IrM8U9UsdNWWoruSXtbK54Rq33fepf+aeSzeCSnmjX/AFH0WaeJb7cPN0fDjdNpWzgDgdCT4BxwDM9JGcAcAlFQOFQAjOAOB8CT4A4HwAjfFxwCT4BxwAI6nFxakuq5mst6aUaV/c0oLTBSjJJdIqpTjUaS9CcnhG26tHsvufwNR77P753X6j/1qZZw58WLXViaN0+DR/em07qn1sizlX8GX4ps/m1PrZloI2/KWjgeXX4gABFaAAAAAAAAAAAAAAAAAADzh4Rn913XRPxipz9rLb4FIJ0rjP5Nv9FkHvHsSpd3l9Um1C3hcVVFpduo02ml5kl0yWHwYxVPxuMeUU6KSXmSTwXW6M3ArjxbEnSidTpRMG+vpU1BqnVrapxg1TWXBS/ry/wrzsyNfMpaXboQ0Ij9n7UhXdZQU06NWVGepJZlFJvGHzXM42xtRW1CpXlGUo00m4xxl5ko8s94EhoQcEdMauUn6Vk+uIB26EcaEdfEOOIB9XVNcOp8yX0WaO33f3zue63f+2pm67ip5OfzZfBlT3v3HjepV6MuFcxgo9r5Oql+DGf5L82pebqnyxOs4Z9RSb1xC2+DH8UWfzan1sy0Fb8HdHh7Mt6fPNN1oSysNSjXnGSa9TTRZCNuqzhRilY7AAOLAAAAAAAAAAAAAAAAAAAanvo+Sr+utdv33FRnVuA8O776XwZ3XvyVb9Lc/XzOjcRc7rvp/Bl1vxQhKb2yei06/wBNtunzmVeVlGOzqt2uIrmnXk6U1OeYLxhRxGOcY5t+0vV7dRo06lWo9MIJyk+vJehedlUpb33dft2thWqU+aVSU2tWO6OPc2UpsW6jKP2SUI1I13c66ulVE5WspJtrT1WeuOeMmNVina37oTp8DhU1KlShcqnxONDEour58JppeombTfCar06F5a1bSVRqNOTk5RbbwuqXLLSys4yZO3964W1VW9OnUubh48nBtacrKTaTecc8JdPQBY6FVOKw+nJ966nZrKRV3vu6OJ3Oz61OlyzNTb0++OPe0WD7OW/ivjmvyGnOcc85xp0/lZ5YAltYc/8AgpFLe+7rJzttn1qlLLxNya1Y9GI49zZI7v71Quart6lOpbXCz5KfPVhZaTaTzjnhpcvSBY60+xL5r+BnW77C7kRtZdmXzX8DOtpdiPciVVd0vsOKVLl+XVfvm2/iSBgbF+S/z1PpMzzk9Uq9IAAcSAAAAAAAAAAAAAAAAAABqi6Xkav6W4+vmfO4EMyu++n8GfNS6jUp3cYtaqVzeU5rzxauJtZ700/adm4E8O676fwZbbohCd3hVvG1qyuoudBaeJFKTz21jlHn1wYdKE6tlQey5UKcOWjjRk4qC1Jxxzalq9PrJm4UKkJ06kVOE04zi+kk1hplS+0OjFy4Fze28W86YT5e9Yb9uSpNDbYo3NPaFh9k5U60HPyKt+yoy1w5yTim1q0ZXq6+YzN3NMdt7QjVwqstfB1dWnKMsL16NPsTJXZm5tvSrQr1KlxdVINODrTTSa5p46vHreDM3h3Ztr1qdTXTqxSSq0mlJpPkmmsPHv8AWBn7bdOFtXlWwqfDmp6ujTi1j1t9MGq3Rq/YJS7Wjx3Pq08HTnu18u8t63DoyceNc3teMXlQlNY97zj2YLO7KhwPFuHDgadHDx2cf/fPnrnmBxsbhztqEqOHS4cFDT0SUUseprpgp28OmW3LCNLDqR4arafMlKUmn61DPsaMt7h0ot8G5vaEW8uEZrHvWM+3JK7vbtW1k3OnrqVWsOrUacsN80klhZ94Ezc0+xP5svgzizn2Y9yObmp2J/Nl8GY1hPMYdyJ1U8RaNi/Jf56n0mZ5E7sXUattGpB5jKddRa6SUa045XqenJLEZ6rKfjAADiQAAAAAAAAAAAAAAAAAAPNW8jrUNqX0qM4QcriqpKdSFOE1KpJpSUmsrrz83qyXDwf3WunVqJY18KWPRmLeCsb6U/vjedm3l90y+WqcNfhS6dtZXp7l0Jzwbf0Z9elHr1/BZbbox6WZmF5VXkfKrHRqPnJU2Ml1TnimNk51Ad/FOeKY2TnIGRxTh1ToTOGwO6rV7Mu5/A1/vTtmvKr4lTk6dKMaSquPKVWU4KWHLqo4kuS6885LzLo/aa42x+MKr9dv9TTLKMOuvNaeDc/g+paNmWseXJVFy6fKzLEQe5P4vt/1n1sycIT1aeD5dfiAAHFoAAAAAAAAAAAAAAAAAAPO2/eI7QvHopz8vN9tSeMN8uTXJ5/ciZ8HfK3fdS+iyM37hnaF5+mqZ9537lbRhGDpSajLkubx+DnHsaa5+lF1o8Hl6PiffNZ9V41nzrMbi93vOHV/nJVh6mWW5jWYjq9w4vd7xhzLL1nOswuL3e854q9K96GDMMzWcOZicVele9DjL0r3oYMwynPk/wCfMa127J+OVsdcUMfsKZfK11GEXKcoxivPJpI11tC5VWvVqrsxnJaE850xioRbXdFP2llHn6+0TWIb18HTzsq0b5vTPr+lmWQrXg4/FVn82f1syyldustnA8qvxAADi0AAAAAAAAAAAAAAAAAAGnN8d1ryrd16lKjWqRnUqS5QaS7XLD6NNYZWqu5O0H/dK/q7P84PRALOYwfQV3TMTLzhU3I2r5ra797X/J1/aHth9Le7/aJfGR6TBzeujTY/aXnG78HO2YacUq08rPYrJ6fU+0Y32hbZ/N7v9ov4j0uDm5Lkd5eaI7g7Yys292l53rTx6/wjLj4ONpv+pdfvX/c9GAbjkd5ed6vg82gsabW5llSXy01pfbxLnU5vtR9Xk16XnKtfBltCq5eRdtFJtKdeUsvLaS1Tb6YXs9Jv4Hd7k6fP7T/Hnxbg7QWPuSpmPLPEc9XJc+3N46Z5YXN9x9Pcnaf5rV98fRz856BB3mdlNtDFpzNp/iB3Fs6lDZ1rSqxdOpCM1KL6rykmv3NE8AQmcy2UrtrFfQABxIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB//2Q==";
            }}
          />
        </div>
      </Link>

      {/* Info */}
      <div className="p-3 flex flex-col flex-1">
        {/* Brand */}
        {product.brand && (
          <span className="text-xs text-gray-400 mb-1">{product.brand}</span>
        )}

        {/* Name */}
        <Link to={`/products/${product.slug}`} className="block mb-2 flex-1">
          <h3 className="text-sm font-medium text-gray-800 line-clamp-2 leading-snug hover:text-[#6B8FC4] transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Rating stars (placeholder) */}
        <div className="flex items-center gap-1 mb-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              size={11}
              className={
                i <= 4
                  ? "text-yellow-400 fill-yellow-400"
                  : "text-gray-200 fill-gray-200"
              }
            />
          ))}
          <span className="text-xs text-gray-400 ml-1">
            ({product.sold_count})
          </span>
        </div>

        {/* Price */}
        <div className="mb-2">
          <span className="text-base font-bold text-[#6B8FC4]">
            {formatPrice(product.price)}
          </span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-xs text-gray-400 line-through ml-2">
              {formatPrice(product.original_price)}
            </span>
          )}
        </div>

        {/* Stock indicator */}
        {product.stock > 0 && product.stock <= 5 && (
          <p className="text-xs text-orange-600 mb-2 font-medium">
            ⚠ Chỉ còn {product.stock} sản phẩm
          </p>
        )}

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className={`w-full py-2 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 ${
            product.stock === 0
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : "bg-[#6B8FC4] hover:bg-[#5478b0] text-white active:scale-95"
          }`}
        >
          <ShoppingCart size={14} />
          {product.stock === 0 ? "Hết hàng" : "Thêm vào giỏ"}
        </button>
      </div>
    </div>
  );
}
