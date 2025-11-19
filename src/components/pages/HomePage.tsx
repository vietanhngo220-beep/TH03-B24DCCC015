import React, { useState, useMemo } from "react";
import { useProduct } from "../context/ProductContext";
import { type Category } from "../context/types";
import ProductCard from "../components/products/ProductCard";
import Pagination from "../components/common/Pagination";
import "./HomePage.css";

const PRODUCTS_PER_PAGE = 6;
const ALL_CATEGORIES: Category[] = [
  "Điện tử",
  "Quần áo",
  "Đồ ăn",
  "Sách",
  "Khác",
];

const HomePage: React.FC = () => {
  const { state } = useProduct();

  const [searchText, setSearchText] = useState("");
  const [filterCategory, setFilterCategory] = useState<Category | "Tất cả">(
    "Tất cả"
  );
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(Infinity);
  const [currentPage, setCurrentPage] = useState(1);

  // Logic Lọc và Tìm kiếm
  const filteredProducts = useMemo(() => {
    return state.products.filter((p) => {
      if (filterCategory !== "Tất cả" && p.danhMuc !== filterCategory)
        return false;
      if (
        searchText.trim() !== "" &&
        !p.ten.toLowerCase().includes(searchText.toLowerCase())
      )
        return false;
      if (p.gia < minPrice || p.gia > maxPrice) return false;
      return true;
    });
  }, [state.products, searchText, filterCategory, minPrice, maxPrice]);

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);

  // Nếu currentPage > totalPages, tự động reset về 1 trước khi phân trang
  const safeCurrentPage = Math.min(currentPage, totalPages || 1);

  const paginatedProducts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * PRODUCTS_PER_PAGE;
    const endIndex = startIndex + PRODUCTS_PER_PAGE;
    return filteredProducts.slice(startIndex, endIndex);
  }, [filteredProducts, safeCurrentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // ✅ Type-safe filter handlers
  const handleSearchChange = (value: string) => {
    setSearchText(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (value: Category | "Tất cả") => {
    setFilterCategory(value);
    setCurrentPage(1);
  };

  const handleMinPriceChange = (value: number) => {
    setMinPrice(value);
    setCurrentPage(1);
  };

  const handleMaxPriceChange = (value: number) => {
    setMaxPrice(value);
    setCurrentPage(1);
  };

  return (
    <div className="home-page">
      <h1 className="page-title">Danh Sách Sản Phẩm</h1>

      {/* Thanh Tìm Kiếm và Bộ Lọc */}
      <div className="filter-controls-group border rounded">
        <input
          type="text"
          placeholder="Tìm kiếm theo tên..."
          value={searchText}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="form-control filter-input"
        />

        <select
          value={filterCategory}
          onChange={(e) =>
            handleCategoryChange(
              e.target.value === "Tất cả"
                ? "Tất cả"
                : (e.target.value as Category)
            )
          }
          className="form-select filter-select"
        >
          <option value="Tất cả">-- Lọc Danh Mục --</option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Giá tối thiểu"
          value={minPrice === 0 ? "" : minPrice}
          onChange={(e) => handleMinPriceChange(Number(e.target.value) || 0)}
          className="form-control filter-input"
        />

        <input
          type="number"
          placeholder="Giá tối đa"
          value={maxPrice === Infinity ? "" : maxPrice}
          onChange={(e) =>
            handleMaxPriceChange(Number(e.target.value) || Infinity)
          }
          className="form-control filter-input"
        />
      </div>

      {/* Danh Sách Sản Phẩm */}
      <div className="product-list-grid">
        {paginatedProducts.length > 0 ? (
          paginatedProducts.map((product) => (
            <div key={product.id}>
              <ProductCard product={product} />
            </div>
          ))
        ) : (
          <div className="no-products-found">
            <p className="alert-info">Không tìm thấy sản phẩm nào.</p>
          </div>
        )}
      </div>

      {/* Phân Trang */}
      <Pagination
        currentPage={safeCurrentPage}
        totalPages={totalPages}
        totalItems={filteredProducts.length}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default HomePage;