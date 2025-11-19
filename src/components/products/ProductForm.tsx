import React, { useState } from "react";
import type { Product, Category } from "../../context/types";
import { validateProduct, type FormErrors } from "../../validation/validation";
import "./ProductForm.css";

interface ProductFormProps {
  initialProduct?: Product;
  onSubmit: (productData: Omit<Product, "id">) => void;
  submitButtonText: string;
}

const CATEGORIES: Category[] = ["Điện tử", "Quần áo", "Đồ ăn", "Sách", "Khác"];

const ProductForm: React.FC<ProductFormProps> = ({
  initialProduct,
  onSubmit,
  submitButtonText,
}) => {
  // danhMuc có thể "" khi chưa chọn
  const [formData, setFormData] = useState<{
    ten: string;
    danhMuc: Category | "";
    gia: number;
    soLuong: number;
    moTa: string;
  }>({
    ten: initialProduct?.ten ?? "",
    danhMuc: initialProduct?.danhMuc ?? "",
    gia: initialProduct ? Number(initialProduct.gia) : 0,
    soLuong: initialProduct ? Number(initialProduct.soLuong) : 0,
    moTa: initialProduct?.moTa ?? "",
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    const finalValue =
      name === "gia" || name === "soLuong" ? Number(value) : value;

    setFormData((prev) => ({ ...prev, [name]: finalValue }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name as keyof FormErrors]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.danhMuc === "") {
      setErrors((prev) => ({ ...prev, danhMuc: "Vui lòng chọn danh mục" }));
      return;
    }

    const productToValidate: Omit<Product, "id"> = {
      ten: formData.ten,
      danhMuc: formData.danhMuc, // đã chắc chắn là Category
      gia: Number(formData.gia) || 0,
      soLuong: Number(formData.soLuong) || 0,
      moTa: formData.moTa,
    };

    const validationErrors = validateProduct(productToValidate);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit(productToValidate);
  };

  const renderError = (key: keyof FormErrors) =>
    errors[key] ? <span className="text-danger">{errors[key]}</span> : null;

  return (
    <form onSubmit={handleSubmit} className="product-form border rounded p-3">
      <div className="form-group mb-3">
        <label className="form-label">Tên Sản Phẩm:</label>
        <input
          type="text"
          name="ten"
          value={formData.ten}
          onChange={handleChange}
          className="form-control"
        />
        {renderError("ten")}
      </div>

      <div className="form-group mb-3">
        <label className="form-label">Danh Mục:</label>
        <select
          name="danhMuc"
          value={formData.danhMuc}
          onChange={
            handleChange as (e: React.ChangeEvent<HTMLSelectElement>) => void
          }
          className="form-select"
        >
          <option value="">-- Chọn Danh Mục --</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {renderError("danhMuc")}
      </div>

      <div className="form-group mb-3">
        <label className="form-label">Giá:</label>
        <input
          type="number"
          name="gia"
          value={formData.gia}
          onChange={handleChange}
          className="form-control"
        />
        {renderError("gia")}
      </div>

      <div className="form-group mb-3">
        <label className="form-label">Số Lượng:</label>
        <input
          type="number"
          name="soLuong"
          value={formData.soLuong}
          onChange={handleChange}
          className="form-control"
        />
        {renderError("soLuong")}
      </div>

      <div className="form-group mb-3">
        <label className="form-label">Mô Tả:</label>
        <textarea
          name="moTa"
          value={formData.moTa}
          onChange={handleChange}
          className="form-control"
        />
      </div>

      <button type="submit" className="btn btn-primary">
        {submitButtonText}
      </button>
    </form>
  );
};

export default ProductForm;